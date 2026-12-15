$ErrorActionPreference = "Stop"

$distributionDirectory = Join-Path $PSScriptRoot "..\dist\PixelQuest"
$windowsExecutable = Join-Path $distributionDirectory "PixelQuest-win_x64.exe"
$releaseArchive = Join-Path $PSScriptRoot "..\dist\PixelQuest-release.zip"

if (-not (Test-Path -LiteralPath $windowsExecutable -PathType Leaf)) {
  throw "Windows executable not found: $windowsExecutable"
}

Compress-Archive -LiteralPath $windowsExecutable -DestinationPath $releaseArchive -CompressionLevel Optimal -Force
