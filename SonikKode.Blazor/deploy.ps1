<#
  Publishes SonikKode.Blazor to site4now (sonikkode.com) via Web Deploy (msdeploy).
  This REPLACES whatever is live, including the Angular version of the site.

  Usage:
    .\deploy.ps1 -PackageOnly   # build the upload folder only, no connection to the server
    .\deploy.ps1 -WhatIf        # build, then show what would change, no upload
    .\deploy.ps1                # build, back up the live site, deploy (prompts for password)
    .\deploy.ps1 -SkipBuild     # use the upload folder from the last build

  Password: set $env:SONIKKODE_DEPLOY_PASSWORD to skip the prompt. Never commit it.
  Backups go to ..\publish\backup-<date>. The publish folder is git-ignored.
#>
param(
  [switch]$SkipBuild,
  [switch]$WhatIf,
  [switch]$PackageOnly
)

$ErrorActionPreference = 'Stop'

$ServiceUrl = 'https://win9081.site4now.net:8172/MsDeploy.axd?site=empireonemedia-001-site16'
$SiteName   = 'empireonemedia-001-site16'
$UserName   = 'empireonemedia-001'

# Folders under wwwroot that must never be uploaded (private pages).
$PrivateFolders = @('HealthCare')

$MsDeploy = 'C:\Program Files\IIS\Microsoft Web Deploy V3\msdeploy.exe'
if (-not (Test-Path $MsDeploy)) { throw "msdeploy.exe not found at $MsDeploy" }

Set-Location $PSScriptRoot
# Outside the project folder, so the next build does not pick these files up as content.
$PublishRoot = Join-Path (Split-Path $PSScriptRoot) 'publish'
$BuildDir = Join-Path $PublishRoot 'build'
$SiteDir  = Join-Path $PublishRoot 'site'

if (-not $SkipBuild) {
  Write-Host 'Publishing (Release)...' -ForegroundColor Cyan
  foreach ($dir in $BuildDir, $SiteDir) { if (Test-Path $dir) { Remove-Item $dir -Recurse -Force } }
  dotnet publish -c Release -o $BuildDir
  if ($LASTEXITCODE -ne 0) { throw 'Publish failed.' }

  # The site root holds only web.config and wwwroot. dotnet publish leaves web.config out, so copy it here.
  New-Item -ItemType Directory -Path $SiteDir | Out-Null
  Copy-Item (Join-Path $BuildDir 'wwwroot') $SiteDir -Recurse
  Copy-Item (Join-Path $PSScriptRoot 'web.config') $SiteDir
  foreach ($name in $PrivateFolders) {
    $private = Join-Path $SiteDir "wwwroot\$name"
    if (Test-Path $private) { Remove-Item $private -Recurse -Force }
  }
}

# Check the upload folder, whether it was just built or not.
foreach ($needed in 'web.config', 'wwwroot\index.html', 'wwwroot\_framework') {
  if (-not (Test-Path (Join-Path $SiteDir $needed))) { throw "$needed is missing from $SiteDir" }
}
foreach ($name in $PrivateFolders) {
  if (Test-Path (Join-Path $SiteDir "wwwroot\$name")) { throw "Private folder $name is in $SiteDir. Not deploying." }
}
Write-Host "Upload folder ready: $SiteDir" -ForegroundColor Green
if ($PackageOnly) { return }

$Password = $env:SONIKKODE_DEPLOY_PASSWORD
if (-not $Password) {
  $secure = Read-Host "Web Deploy password for $UserName" -AsSecureString
  $Password = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
    [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure))
}
$Remote = "contentPath=`"$SiteName`",computerName=`"$ServiceUrl`",userName=`"$UserName`",password=`"$Password`",authType=`"Basic`""

if (-not $WhatIf) {
  $Backup = Join-Path $PublishRoot ("backup-" + (Get-Date -Format 'yyyyMMdd-HHmmss'))
  New-Item -ItemType Directory -Path $Backup -Force | Out-Null
  Write-Host "Backing up the live site -> $Backup ..." -ForegroundColor Cyan
  & $MsDeploy '-verb:sync' "-source:$Remote" "-dest:contentPath=`"$Backup`"" '-allowUntrusted'
  if ($LASTEXITCODE -ne 0) { throw "Backup failed with exit code $LASTEXITCODE. Nothing was deployed." }
}

$msArgs = @(
  '-verb:sync',
  "-source:contentPath=`"$SiteDir`"",
  "-dest:$Remote",
  '-allowUntrusted',
  '-enableRule:AppOffline',
  '-skip:Directory=\\App_Data$',
  '-skip:Directory=\\\.well-known$'
)
if ($WhatIf) { $msArgs += '-whatif' }

Write-Host "Deploying $SiteDir -> $SiteName ..." -ForegroundColor Cyan
& $MsDeploy @msArgs
if ($LASTEXITCODE -ne 0) { throw "msdeploy failed with exit code $LASTEXITCODE" }
if ($WhatIf) { Write-Host 'Preview only. Nothing was changed.' -ForegroundColor Yellow }
else { Write-Host 'Deploy complete.' -ForegroundColor Green }
