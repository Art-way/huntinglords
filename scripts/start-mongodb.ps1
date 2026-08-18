$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$databasePath = Join-Path $projectRoot ".mongodb\data"
$runtimePath = Join-Path $env:TEMP "huntinglords-mongodb"
$mongodPath = "C:\Program Files\MongoDB\Server\8.0\bin\mongod.exe"

$listener = Get-NetTCPConnection -LocalPort 27017 -State Listen -ErrorAction SilentlyContinue
if ($listener) {
  Write-Output "MongoDB is already listening on 127.0.0.1:27017."
  exit 0
}

if (-not (Test-Path -LiteralPath $mongodPath)) {
  throw "MongoDB was not found at $mongodPath"
}

New-Item -ItemType Directory -Path $databasePath -Force | Out-Null
New-Item -ItemType Directory -Path $runtimePath -Force | Out-Null

$databaseArgument = "--dbpath=`"$databasePath`""
Start-Process -FilePath $mongodPath `
  -ArgumentList $databaseArgument, "--bind_ip=127.0.0.1", "--port=27017" `
  -WindowStyle Hidden `
  -RedirectStandardOutput (Join-Path $runtimePath "mongodb.out.log") `
  -RedirectStandardError (Join-Path $runtimePath "mongodb.err.log") | Out-Null

for ($attempt = 0; $attempt -lt 20; $attempt++) {
  Start-Sleep -Milliseconds 250
  if (Get-NetTCPConnection -LocalPort 27017 -State Listen -ErrorAction SilentlyContinue) {
    Write-Output "MongoDB started on 127.0.0.1:27017 using $databasePath"
    exit 0
  }
}

throw "MongoDB did not start. Check $runtimePath\mongodb.err.log"
