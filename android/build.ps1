$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$version = (Get-Content "$root\package.json" -Raw -Encoding UTF8 | ConvertFrom-Json).version
Set-Location -LiteralPath $root
$dir = ".tmp\mobile\build-$([guid]::NewGuid().ToString('N').Substring(0,8))"
$out = "$root\release\$version"
$tools = "$env:ANDROID_HOME\build-tools\35.0.0"
$jar = "$env:ANDROID_HOME\platforms\android-36\android.jar"
$lib = $env:KOTLIN_LIB
$stdlib = "$lib\kotlin-stdlib-2.0.21.jar"
$java = "$env:JAVA_HOME\bin\java.exe"
function Invoke-BuildTool($file) {
    & $file @args
    if ($LASTEXITCODE -ne 0) { throw "$file failed: $LASTEXITCODE" }
}
New-Item -ItemType Directory -Path $dir,"$dir\gen","$dir\classes","$dir\dex","$dir\res\drawable-nodpi",$out -Force | Out-Null
Copy-Item -LiteralPath "$root\build\icon.png" -Destination "$dir\res\drawable-nodpi\icon.png"
Invoke-BuildTool "$tools\aapt2.exe" compile --dir android\res -o "$dir\res.zip"
Invoke-BuildTool "$tools\aapt2.exe" compile --dir "$dir\res" -o "$dir\icon.zip"
Invoke-BuildTool "$tools\aapt2.exe" link -o "$dir\base.apk" --manifest android\AndroidManifest.xml -I $jar --java "$dir\gen" "$dir\res.zip" "$dir\icon.zip"
Invoke-BuildTool "$env:JAVA_HOME\bin\javac.exe" --release 8 -d "$dir\classes" "$dir\gen\dev\yingcheng\R.java"
Invoke-BuildTool $java -cp "$lib\*" org.jetbrains.kotlin.cli.jvm.K2JVMCompiler -jvm-target 1.8 -no-stdlib -no-reflect -classpath "$jar;$stdlib;$dir\classes" -d "$dir\code.jar" "$PSScriptRoot\src"
Invoke-BuildTool "$env:JAVA_HOME\bin\jar.exe" cf "$dir\r.jar" -C "$dir\classes" .
Invoke-BuildTool $java -cp "$tools\lib\d8.jar" com.android.tools.r8.D8 --release --min-api 26 --lib $jar --output "$dir\dex" "$dir\r.jar" "$dir\code.jar" $stdlib
Push-Location "$dir\dex"
try { Invoke-BuildTool "$tools\aapt.exe" add "..\base.apk" classes.dex } finally { Pop-Location }
Invoke-BuildTool "$tools\zipalign.exe" 4 "$dir\base.apk" "$dir\aligned.apk"

# Keep the signing identity outside the checkout and protect the password with Windows DPAPI.
$keyDir = "$env:LOCALAPPDATA\YingChengBuild"
$key = "$keyDir\android.p12"
$pass = "$keyDir\android.dpapi"
New-Item -ItemType Directory -Path $keyDir -Force | Out-Null
if (!(Test-Path $pass) -and !(Test-Path $key)) {
    $bytes = New-Object byte[] 32
    [Security.Cryptography.RandomNumberGenerator]::Fill($bytes)
    ConvertTo-SecureString ([Convert]::ToBase64String($bytes)) -AsPlainText -Force | ConvertFrom-SecureString | Set-Content -LiteralPath $pass
}
$env:YC_STORE_PASS = ConvertFrom-SecureString (Get-Content -LiteralPath $pass | ConvertTo-SecureString) -AsPlainText
try {
    if (!(Test-Path $key)) {
        Invoke-BuildTool "$env:JAVA_HOME\bin\keytool.exe" -genkeypair -keystore $key '-storepass:env' YC_STORE_PASS -storetype PKCS12 -alias yingcheng -keyalg RSA -keysize 3072 -validity 12000 -dname "CN=YingCheng Android"
    }
    $apk = "$out\YingCheng_$version.apk"
    Invoke-BuildTool $java -jar "$tools\lib\apksigner.jar" sign --ks $key --ks-pass env:YC_STORE_PASS --v4-signing-enabled false --out "$dir\signed.apk" "$dir\aligned.apk"
    Invoke-BuildTool $java -jar "$tools\lib\apksigner.jar" verify --verbose "$dir\signed.apk"
    Copy-Item -LiteralPath "$dir\signed.apk" -Destination $apk -Force
    Get-FileHash -LiteralPath $apk | Format-List
} finally { $env:YC_STORE_PASS = $null }
