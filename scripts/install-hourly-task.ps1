[CmdletBinding()]
param(
    [string]$TaskName = "OLX GeckoAPI Hourly"
)

$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $PSScriptRoot
$runner = Join-Path $projectRoot "scripts\run-once.ps1"

if (-not (Test-Path -LiteralPath $runner -PathType Leaf)) {
    throw "Runner não encontrado: $runner"
}

$envFile = Join-Path $projectRoot ".env"
$userToken = [Environment]::GetEnvironmentVariable("GECKO_API_TOKEN", "User")
$userDatabaseUrl = [Environment]::GetEnvironmentVariable("DATABASE_URL", "User")
$hasTokenInEnvFile = $false
$hasDatabaseInEnvFile = $false

if (Test-Path -LiteralPath $envFile -PathType Leaf) {
    $envLines = Get-Content -LiteralPath $envFile
    $hasTokenInEnvFile = [bool]($envLines | Where-Object { $_ -match '^GECKO_API_TOKEN\s*=\s*[^#\s].*$' })
    $hasDatabaseInEnvFile = [bool]($envLines | Where-Object { $_ -match '^DATABASE_URL\s*=\s*[^#\s].*$' })
}

if ([string]::IsNullOrWhiteSpace($userToken) -and -not $hasTokenInEnvFile) {
    throw "Configure GECKO_API_TOKEN no arquivo .env ou como variável de ambiente do usuário."
}

if ([string]::IsNullOrWhiteSpace($userDatabaseUrl) -and -not $hasDatabaseInEnvFile) {
    throw "Configure DATABASE_URL no arquivo .env ou como variável de ambiente do usuário."
}

$powershell = (Get-Command powershell.exe -ErrorAction Stop).Source
$arguments = "-NoProfile -ExecutionPolicy Bypass -File `"$runner`""
$action = New-ScheduledTaskAction -Execute $powershell -Argument $arguments
$startAt = (Get-Date).AddMinutes(1)
$trigger = New-ScheduledTaskTrigger -Once -At $startAt -RepetitionInterval (New-TimeSpan -Hours 1) -RepetitionDuration (New-TimeSpan -Days 3650)
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -ExecutionTimeLimit (New-TimeSpan -Minutes 10) -MultipleInstances IgnoreNew
$principal = New-ScheduledTaskPrincipal -UserId "$env:USERDOMAIN\$env:USERNAME" -LogonType Interactive -RunLevel Limited

Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Force | Out-Null
Write-Output "Tarefa instalada: $TaskName"
Write-Output "Primeira execução prevista para: $startAt"
