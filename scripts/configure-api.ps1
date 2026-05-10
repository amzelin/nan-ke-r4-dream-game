param(
  [switch]$DryRun
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$EnvPath = Join-Path $ProjectRoot ".env"
$ExamplePath = Join-Path $ProjectRoot ".env.example"

function Ensure-EnvFile {
  if (Test-Path -LiteralPath $EnvPath) {
    return
  }

  if (Test-Path -LiteralPath $ExamplePath) {
    Copy-Item -LiteralPath $ExamplePath -Destination $EnvPath
    return
  }

  New-Item -ItemType File -Path $EnvPath -Force | Out-Null
}

function Read-EnvValues {
  Ensure-EnvFile
  $values = [ordered]@{}
  foreach ($line in [System.IO.File]::ReadAllLines($EnvPath)) {
    if ($line -match '^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$') {
      $key = $Matches[1]
      $rawValue = $Matches[2].Trim()
      if (($rawValue.StartsWith('"') -and $rawValue.EndsWith('"')) -or ($rawValue.StartsWith("'") -and $rawValue.EndsWith("'"))) {
        $rawValue = $rawValue.Substring(1, $rawValue.Length - 2)
      }
      $values[$key] = $rawValue.Replace('\"', '"')
    }
  }
  return $values
}

function Format-EnvValue([string]$value) {
  if ($null -eq $value) {
    $value = ""
  }
  $safeValue = $value.Replace("`r", "").Replace("`n", "").Replace('"', '\"')
  return '"' + $safeValue + '"'
}

function Save-EnvValues($newValues, [string[]]$orderedKeys) {
  Ensure-EnvFile
  $lines = [System.Collections.Generic.List[string]]::new()
  foreach ($line in [System.IO.File]::ReadAllLines($EnvPath)) {
    $lines.Add($line)
  }

  $updated = New-Object "System.Collections.Generic.HashSet[string]"
  for ($index = 0; $index -lt $lines.Count; $index += 1) {
    $line = $lines[$index]
    if ($line -match '^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=') {
      $key = $Matches[1]
      if ($newValues.ContainsKey($key)) {
        $lines[$index] = "$key=$(Format-EnvValue $newValues[$key])"
        [void]$updated.Add($key)
      }
    }
  }

  $missingKeys = @()
  foreach ($key in $orderedKeys) {
    if ($newValues.ContainsKey($key) -and -not $updated.Contains($key)) {
      $missingKeys += $key
    }
  }

  if ($missingKeys.Count -gt 0) {
    if ($lines.Count -gt 0 -and $lines[$lines.Count - 1].Trim() -ne "") {
      $lines.Add("")
    }
    $lines.Add("# API configuration written by scripts/configure-api.ps1")
    foreach ($key in $missingKeys) {
      $lines.Add("$key=$(Format-EnvValue $newValues[$key])")
    }
  }

  $encoding = New-Object System.Text.UTF8Encoding $false
  [System.IO.File]::WriteAllText($EnvPath, ($lines -join [Environment]::NewLine) + [Environment]::NewLine, $encoding)
}

function Get-EnvValue($values, [string]$key, [string]$fallback = "") {
  if ($values.ContainsKey($key)) {
    return [string]$values[$key]
  }
  return $fallback
}

if ($DryRun) {
  $null = Read-EnvValues
  Write-Host "API config script dry-run passed. Target env file: $EnvPath"
  exit 0
}

Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
[System.Windows.Forms.Application]::EnableVisualStyles()

$envValues = Read-EnvValues
$controls = @{}

function Add-Label($parent, [string]$text, [int]$x, [int]$y) {
  $label = New-Object System.Windows.Forms.Label
  $label.Text = $text
  $label.Location = New-Object System.Drawing.Point($x, $y)
  $label.Size = New-Object System.Drawing.Size(260, 18)
  $parent.Controls.Add($label)
  return $label
}

function Add-TextField($parent, [string]$key, [string]$label, [int]$y, [string]$fallback = "", [bool]$password = $false) {
  Add-Label $parent $label 12 $y | Out-Null
  $box = New-Object System.Windows.Forms.TextBox
  $box.Location = New-Object System.Drawing.Point(12, ($y + 20))
  $box.Size = New-Object System.Drawing.Size(280, 22)
  $box.Text = Get-EnvValue $envValues $key $fallback
  $box.UseSystemPasswordChar = $password
  $parent.Controls.Add($box)
  $script:controls[$key] = $box
  return $box
}

function Add-ComboField($parent, [string]$key, [string]$label, [int]$y, [string[]]$items, [string]$fallback = "") {
  Add-Label $parent $label 12 $y | Out-Null
  $combo = New-Object System.Windows.Forms.ComboBox
  $combo.Location = New-Object System.Drawing.Point(12, ($y + 20))
  $combo.Size = New-Object System.Drawing.Size(280, 24)
  $combo.DropDownStyle = [System.Windows.Forms.ComboBoxStyle]::DropDown
  [void]$combo.Items.AddRange($items)
  $combo.Text = Get-EnvValue $envValues $key $fallback
  $parent.Controls.Add($combo)
  $script:controls[$key] = $combo
  return $combo
}

function Add-Group($form, [string]$title, [int]$x) {
  $group = New-Object System.Windows.Forms.GroupBox
  $group.Text = $title
  $group.Location = New-Object System.Drawing.Point($x, 58)
  $group.Size = New-Object System.Drawing.Size(305, 510)
  $form.Controls.Add($group)
  return $group
}

$form = New-Object System.Windows.Forms.Form
$form.Text = "Dream Recorder API Configuration"
$form.StartPosition = "CenterScreen"
$form.Size = New-Object System.Drawing.Size(980, 690)
$form.FormBorderStyle = [System.Windows.Forms.FormBorderStyle]::FixedDialog
$form.MaximizeBox = $false

$header = New-Object System.Windows.Forms.Label
$header.Text = "Fill local .env API settings. Secrets stay on this machine and are not written to docs."
$header.Location = New-Object System.Drawing.Point(16, 16)
$header.Size = New-Object System.Drawing.Size(900, 24)
$header.Font = New-Object System.Drawing.Font("Segoe UI", 10, [System.Drawing.FontStyle]::Bold)
$form.Controls.Add($header)

$textGroup = Add-Group $form "1. Text API" 15
Add-ComboField $textGroup "TEXT_PROVIDER" "Provider: openai or anthropic" 28 @("openai", "anthropic") "openai" | Out-Null
Add-TextField $textGroup "TEXT_BASE_URL" "OpenAI-compatible base URL" 78 "" $false | Out-Null
Add-TextField $textGroup "TEXT_API_KEY" "OpenAI-compatible API key" 128 "" $true | Out-Null
Add-TextField $textGroup "TEXT_MODEL" "Text model name" 178 "gpt-4o-mini" $false | Out-Null
Add-TextField $textGroup "ANTHROPIC_BASE_URL" "Anthropic-compatible base URL" 240 "" $false | Out-Null
Add-TextField $textGroup "ANTHROPIC_AUTH_TOKEN" "Anthropic auth token" 290 "" $true | Out-Null

$imageGroup = Add-Group $form "2. Image API" 335
Add-ComboField $imageGroup "IMAGE_PROVIDER" "Provider: mock/openai/openai-compatible" 28 @("mock", "openai", "openai-compatible") "mock" | Out-Null
Add-TextField $imageGroup "IMAGE_BASE_URL" "Image base URL" 78 "https://api.openai-proxy.org/v1" $false | Out-Null
Add-TextField $imageGroup "IMAGE_API_KEY" "Image API key" 128 "" $true | Out-Null
Add-TextField $imageGroup "IMAGE_MODEL" "Image model name" 178 "gpt-image-2" $false | Out-Null
Add-TextField $imageGroup "IMAGE_SIZE" "Image size" 240 "auto" $false | Out-Null
Add-TextField $imageGroup "IMAGE_QUALITY" "Image quality" 290 "low" $false | Out-Null

$videoGroup = Add-Group $form "3. Video API" 655
Add-ComboField $videoGroup "VIDEO_PROVIDER" "Provider: mock or veo" 28 @("mock", "veo") "mock" | Out-Null
Add-TextField $videoGroup "VIDEO_BASE_URL" "Video base URL" 78 "https://api.openai-proxy.org/google/v1/models/{model}" $false | Out-Null
Add-TextField $videoGroup "VIDEO_API_KEY" "Video API key" 128 "" $true | Out-Null
Add-TextField $videoGroup "VIDEO_MODEL" "Video model name" 178 "veo-3.1-fast-generate-001" $false | Out-Null
Add-TextField $videoGroup "VIDEO_DURATION_SECONDS" "Duration seconds: 4/6/8" 228 "4" $false | Out-Null
Add-TextField $videoGroup "VIDEO_ASPECT_RATIO" "Aspect ratio: 16:9 or 9:16" 278 "16:9" $false | Out-Null
Add-TextField $videoGroup "VIDEO_RESOLUTION" "Resolution" 328 "720p" $false | Out-Null
Add-ComboField $videoGroup "ENABLE_REAL_VIDEO_GENERATION" "Enable real video generation" 378 @("false", "true") "false" | Out-Null
Add-TextField $videoGroup "VIDEO_POLL_INTERVAL_MS" "Poll interval ms" 428 "15000" $false | Out-Null
Add-TextField $videoGroup "VIDEO_MAX_WAIT_MS" "Max wait ms" 470 "900000" $false | Out-Null

$showKeys = New-Object System.Windows.Forms.CheckBox
$showKeys.Text = "Show API keys"
$showKeys.Location = New-Object System.Drawing.Point(20, 585)
$showKeys.Size = New-Object System.Drawing.Size(160, 24)
$showKeys.Add_CheckedChanged({
  foreach ($key in @("TEXT_API_KEY", "ANTHROPIC_AUTH_TOKEN", "IMAGE_API_KEY", "VIDEO_API_KEY")) {
    if ($controls.ContainsKey($key)) {
      $controls[$key].UseSystemPasswordChar = -not $showKeys.Checked
    }
  }
})
$form.Controls.Add($showKeys)

$hint = New-Object System.Windows.Forms.Label
$hint.Text = "Recommended: keep VIDEO_PROVIDER=mock and ENABLE_REAL_VIDEO_GENERATION=false unless you intentionally want a paid Veo request."
$hint.Location = New-Object System.Drawing.Point(190, 587)
$hint.Size = New-Object System.Drawing.Size(650, 22)
$form.Controls.Add($hint)

$saveButton = New-Object System.Windows.Forms.Button
$saveButton.Text = "Save to .env"
$saveButton.Location = New-Object System.Drawing.Point(690, 620)
$saveButton.Size = New-Object System.Drawing.Size(120, 30)
$saveButton.Add_Click({
  $orderedKeys = @(
    "TEXT_PROVIDER", "TEXT_BASE_URL", "TEXT_API_KEY", "TEXT_MODEL", "ANTHROPIC_BASE_URL", "ANTHROPIC_AUTH_TOKEN",
    "IMAGE_PROVIDER", "IMAGE_BASE_URL", "IMAGE_API_KEY", "IMAGE_MODEL", "IMAGE_SIZE", "IMAGE_QUALITY",
    "VIDEO_PROVIDER", "VIDEO_BASE_URL", "VIDEO_API_KEY", "VIDEO_MODEL", "VIDEO_DURATION_SECONDS", "VIDEO_ASPECT_RATIO",
    "VIDEO_RESOLUTION", "ENABLE_REAL_VIDEO_GENERATION", "VIDEO_POLL_INTERVAL_MS", "VIDEO_MAX_WAIT_MS"
  )
  $newValues = @{}
  foreach ($key in $orderedKeys) {
    $newValues[$key] = [string]$controls[$key].Text
  }
  Save-EnvValues $newValues $orderedKeys
  [System.Windows.Forms.MessageBox]::Show("Saved API configuration to .env.", "Saved", "OK", "Information") | Out-Null
  $form.Close()
})
$form.Controls.Add($saveButton)

$cancelButton = New-Object System.Windows.Forms.Button
$cancelButton.Text = "Cancel"
$cancelButton.Location = New-Object System.Drawing.Point(825, 620)
$cancelButton.Size = New-Object System.Drawing.Size(120, 30)
$cancelButton.Add_Click({ $form.Close() })
$form.Controls.Add($cancelButton)

[void]$form.ShowDialog()
