$ErrorActionPreference = "Stop"

$distributionDirectory = Join-Path $PSScriptRoot "..\dist\PixelRealms"
$windowsExecutable = Join-Path $distributionDirectory "PixelRealms-win_x64.exe"
$releaseArchive = Join-Path $PSScriptRoot "..\dist\PixelRealms-release.zip"

if (-not (Test-Path -LiteralPath $windowsExecutable -PathType Leaf)) {
  throw "Windows executable not found: $windowsExecutable"
}

Compress-Archive -LiteralPath $windowsExecutable -DestinationPath $releaseArchive -CompressionLevel Optimal -Force
