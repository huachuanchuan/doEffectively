param([Parameter(Mandatory)][string] $JsonJar)
$ErrorActionPreference = 'Stop'
$json = (Resolve-Path -LiteralPath $JsonJar).Path
$stdlib = "$env:KOTLIN_LIB\kotlin-stdlib-2.0.21.jar"
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
    New-Item -ItemType Directory -Force -Path .tmp/mobile | Out-Null
    $out = ".tmp/mobile/tests.jar"
    $src = "android/src/dev/yingcheng"
    java -cp "$env:KOTLIN_LIB\*" org.jetbrains.kotlin.cli.jvm.K2JVMCompiler -jvm-target 1.8 -no-stdlib -no-reflect -classpath "$stdlib;$json" -d $out tests/MobileTest.kt "$src/Records.kt" "$src/Transport.kt"
    if ($LASTEXITCODE) { throw "Kotlin test compilation failed" }
    $env:TEST_CP = "$out;$json;$stdlib"
    node tests/interoperability.mjs
    if ($LASTEXITCODE) { throw "Mobile checks failed" }
} finally {
    Pop-Location
}
