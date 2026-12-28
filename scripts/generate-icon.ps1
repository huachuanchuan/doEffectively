$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName PresentationCore, WindowsBase
$projectRoot = Split-Path -Parent $PSScriptRoot
$sourcePath = Join-Path $projectRoot 'public\favicon.svg'
$iconPath = Join-Path $projectRoot 'build\icon.ico'
$previewPath = Join-Path $projectRoot 'build\icon.png'
$faviconPath = Join-Path $projectRoot 'public\favicon.ico'
$sizes = @(16, 20, 24, 32, 40, 48, 64, 96, 128, 256)

# Render the 32-unit SVG paths directly at each Windows scale, including 125% and 150%.
[xml]$source = Get-Content -LiteralPath $sourcePath -Raw -Encoding UTF8
$brushes = New-Object System.Windows.Media.BrushConverter
$entries = @()
foreach ($size in $sizes + 1024) {
  $visual = New-Object System.Windows.Media.DrawingVisual
  $drawing = $visual.RenderOpen()
  $drawing.PushTransform([System.Windows.Media.ScaleTransform]::new($size / 32, $size / 32))
  foreach ($part in $source.svg.path) {
    $drawing.DrawGeometry($brushes.ConvertFromString($part.fill), $null, [System.Windows.Media.Geometry]::Parse($part.d))
  }
  $drawing.Pop()
  $drawing.Close()
  $bitmap = [System.Windows.Media.Imaging.RenderTargetBitmap]::new($size, $size, 96, 96, [System.Windows.Media.PixelFormats]::Pbgra32)
  $bitmap.Render($visual)
  $png = New-Object System.Windows.Media.Imaging.PngBitmapEncoder
  $png.Frames.Add([System.Windows.Media.Imaging.BitmapFrame]::Create($bitmap))
  $stream = New-Object System.IO.MemoryStream
  try {
    $png.Save($stream)
    $bytes = $stream.ToArray()
    if ($size -le 256) { $entries += ,@($size, $bytes) }
    if ($size -eq 256) { [System.IO.File]::WriteAllBytes($previewPath, $bytes) }
    if ($size -eq 1024) { [System.IO.File]::WriteAllBytes((Join-Path $projectRoot 'build\logo-liquid.png'), $bytes) }
  } finally {
    $stream.Dispose()
  }
}

$output = New-Object System.IO.MemoryStream
$writer = New-Object System.IO.BinaryWriter($output)
try {
  $writer.Write([UInt16]0)
  $writer.Write([UInt16]1)
  $writer.Write([UInt16]$entries.Count)
  $offset = 6 + (16 * $entries.Count)

  foreach ($entry in $entries) {
    $size = [int]$entry[0]
    $bytes = [byte[]]$entry[1]
    $writer.Write([byte]$(if ($size -ge 256) { 0 } else { $size }))
    $writer.Write([byte]$(if ($size -ge 256) { 0 } else { $size }))
    $writer.Write([byte]0)
    $writer.Write([byte]0)
    $writer.Write([UInt16]1)
    $writer.Write([UInt16]32)
    $writer.Write([UInt32]$bytes.Length)
    $writer.Write([UInt32]$offset)
    $offset += $bytes.Length
  }

  foreach ($entry in $entries) {
    $writer.Write([byte[]]$entry[1])
  }

  [System.IO.File]::WriteAllBytes($iconPath, $output.ToArray())
  [System.IO.File]::WriteAllBytes($faviconPath, $output.ToArray())
} finally {
  $writer.Dispose()
  $output.Dispose()
}

Write-Output "Generated Windows icons from $sourcePath"
