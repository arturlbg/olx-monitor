[CmdletBinding()]
param(
    [string]$TaskName = "OLX GeckoAPI Hourly"
)

$ErrorActionPreference = "Stop"
Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction SilentlyContinue
Write-Output "Tarefa removida: $TaskName"
