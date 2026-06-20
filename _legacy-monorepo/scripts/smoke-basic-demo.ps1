$ErrorActionPreference = "Stop"

trap {
  Write-Host "Basic demo smoke test failed: $($_.Exception.Message)" -ForegroundColor Red
  exit 1
}

function Read-EnvValue {
  param([string] $Name)

  $line = Get-Content -Raw -Encoding UTF8 ".env" |
    ForEach-Object { $_ -split "`n" } |
    Where-Object { $_ -match "^$Name=" } |
    Select-Object -First 1

  if (-not $line) {
    return $null
  }

  return ($line -replace "^$Name=", "").Trim().Trim('"')
}

function Assert-RemoteDatabaseConfig {
  $databaseUrl = Read-EnvValue "DATABASE_URL"
  $directUrl = Read-EnvValue "DIRECT_URL"

  if (-not $databaseUrl -or -not $directUrl) {
    throw "DATABASE_URL and DIRECT_URL must be set in .env before running the basic demo smoke test."
  }

  if ($databaseUrl -match "localhost|127\.0\.0\.1" -or $directUrl -match "localhost|127\.0\.0\.1") {
    throw "DATABASE_URL and DIRECT_URL still point to localhost. Fill Supabase connection strings in .env first."
  }
}

function Invoke-Pnpm {
  param([string[]] $Arguments)

  & npm exec --yes pnpm@10.33.2 -- @Arguments
}

function Start-Api {
  $npm = (Get-Command npm.cmd).Source
  $stdout = Join-Path $env:TEMP "dream-recorder-api-smoke.stdout.log"
  $stderr = Join-Path $env:TEMP "dream-recorder-api-smoke.stderr.log"
  Remove-Item -LiteralPath $stdout, $stderr -ErrorAction SilentlyContinue

  $process = Start-Process `
    -FilePath $npm `
    -ArgumentList @("exec", "--yes", "pnpm@10.33.2", "--", "--filter", "@dream/api", "dev") `
    -WorkingDirectory (Get-Location) `
    -RedirectStandardOutput $stdout `
    -RedirectStandardError $stderr `
    -WindowStyle Hidden `
    -PassThru

  return @{
    Process = $process
    Stdout = $stdout
    Stderr = $stderr
  }
}

function Stop-Api {
  param($Api)

  if ($Api -and $Api.Process) {
    Stop-Process -Id $Api.Process.Id -Force -ErrorAction SilentlyContinue
  }

  Get-Process |
    Where-Object { $_.ProcessName -match "node|npm|pnpm|tsx" } |
    Stop-Process -Force -ErrorAction SilentlyContinue
}

function Wait-Health {
  for ($i = 0; $i -lt 30; $i++) {
    Start-Sleep -Milliseconds 1000
    try {
      $response = Invoke-RestMethod -Uri "http://localhost:3000/api/health" -TimeoutSec 2
      if ($response.ok -eq $true) {
        return
      }
    } catch {
      # Keep polling until the API is ready or the timeout expires.
    }
  }

  throw "API health check did not become ready in time."
}

function Invoke-Json {
  param(
    [string] $Method,
    [string] $Path,
    [object] $Body = $null
  )

  $uri = "http://localhost:3000/api$Path"
  $params = @{
    Uri = $uri
    Method = $Method
    TimeoutSec = 10
  }

  if ($null -ne $Body) {
    $params.ContentType = "application/json"
    $params.Body = ($Body | ConvertTo-Json -Depth 10)
  }

  return Invoke-RestMethod @params
}

Assert-RemoteDatabaseConfig

Write-Host "Applying database migrations..."
Invoke-Pnpm @("db:deploy")

Write-Host "Checking database migration status..."
Invoke-Pnpm @("db:status")

Write-Host "Running type checks..."
Invoke-Pnpm @("--filter", "@dream/api", "typecheck")
Invoke-Pnpm @("--filter", "@dream/mobile", "build")

$api = $null
$dreamId = $null

try {
  Write-Host "Starting API..."
  $api = Start-Api
  Wait-Health

  Write-Host "Creating text dream..."
  $createResponse = Invoke-Json -Method "POST" -Path "/dreams" -Body @{
    inputType = "text"
    text = "I walked through a quiet glass forest and found a blue door under the moon."
    timezone = "Asia/Shanghai"
  }
  $dreamId = $createResponse.dream.id

  if (-not $dreamId) {
    throw "POST /api/dreams did not return a dream id."
  }

  Write-Host "Checking detail and status..."
  $detail = Invoke-Json -Method "GET" -Path "/dreams/$dreamId"
  $status = Invoke-Json -Method "GET" -Path "/dreams/$dreamId/status"

  if ($detail.dream.id -ne $dreamId -or $status.dreamId -ne $dreamId) {
    throw "Detail or status response did not match the created dream id."
  }

  Write-Host "Restarting API to verify persistence..."
  Stop-Api $api
  $api = Start-Api
  Wait-Health

  $list = Invoke-Json -Method "GET" -Path "/dreams"
  $found = $list.items | Where-Object { $_.id -eq $dreamId } | Select-Object -First 1
  if (-not $found) {
    throw "Created dream was not found after API restart."
  }

  Write-Host "Checking soft delete..."
  Invoke-Json -Method "DELETE" -Path "/dreams/$dreamId" | Out-Null

  try {
    Invoke-Json -Method "GET" -Path "/dreams/$dreamId" | Out-Null
    throw "Deleted dream was still readable."
  } catch {
    if ($_.Exception.Message -notmatch "404") {
      throw
    }
  }

  Write-Host "Basic demo smoke test passed."
} finally {
  Stop-Api $api
}
