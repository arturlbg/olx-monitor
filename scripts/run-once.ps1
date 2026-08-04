$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $PSScriptRoot
$logDirectory = Join-Path $projectRoot "logs"
$logFile = Join-Path $logDirectory "collector.log"
$node = (Get-Command node.exe -ErrorAction Stop).Source

New-Item -ItemType Directory -Force -Path $logDirectory | Out-Null
Set-Location -LiteralPath $projectRoot

$started = Get-Date -Format "yyyy-MM-dd HH:mm:ss zzz"
Add-Content -LiteralPath $logFile -Value "`n[$started] START"
& $node (Join-Path $projectRoot "src\run.mjs") *>> $logFile
$exitCode = $LASTEXITCODE
$finished = Get-Date -Format "yyyy-MM-dd HH:mm:ss zzz"
Add-Content -LiteralPath $logFile -Value "[$finished] END exit_code=$exitCode"
exit $exitCode
