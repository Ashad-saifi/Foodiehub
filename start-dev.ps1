$ErrorActionPreference = "Stop"

$root = $PSScriptRoot
$backend = Join-Path $root "backend"
$frontend = Join-Path $root "frontend"
$node = Join-Path $env:ProgramFiles "nodejs\node.exe"
$mongo = Join-Path $env:ProgramFiles "MongoDB\Server\8.3\bin\mongod.exe"
$mongoData = Join-Path $env:USERPROFILE "mongodb\data"
$mongoLogs = Join-Path $env:USERPROFILE "mongodb\log"
$mongoLog = Join-Path $mongoLogs "mongod.log"
$vite = Join-Path $root "node_modules\vite\bin\vite.js"

function Test-LocalPort($port) {
  return $null -ne (Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1)
}

foreach ($path in @($node, $mongo, (Join-Path $backend "server.js"), $vite)) {
  if (-not (Test-Path $path)) {
    throw "Required file not found: $path"
  }
}

if (-not (Test-LocalPort 27017)) {
  New-Item -ItemType Directory -Force -Path $mongoData, $mongoLogs | Out-Null
  Start-Process -FilePath $mongo -ArgumentList @(
    "--dbpath", $mongoData,
    "--logpath", $mongoLog,
    "--logappend",
    "--bind_ip_all",
    "--port", "27017"
  )
  Write-Host "Starting MongoDB..."
} else {
  Write-Host "MongoDB is already running."
}

if (-not (Test-LocalPort 5000)) {
  Start-Process -FilePath $node -ArgumentList "server.js" -WorkingDirectory $backend
  Write-Host "Starting backend..."
} else {
  Write-Host "Backend is already running."
}

if (-not (Test-LocalPort 5173)) {
  Start-Process -FilePath $node -ArgumentList @($vite, "--host", "0.0.0.0", "--port", "5173") -WorkingDirectory $frontend
  Write-Host "Starting frontend..."
} else {
  Write-Host "Frontend is already running."
}

Write-Host "Frontend: http://localhost:5173/"
Write-Host "Backend:  http://localhost:5000/"