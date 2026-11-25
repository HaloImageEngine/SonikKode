<#
  Builds SonikKode.Angular and publishes it to site4now via Web Deploy (msdeploy).

  Usage:
    .\deploy.ps1              # build + deploy (prompts for password)
    .\deploy.ps1 -WhatIf      # show what would change, no upload
    .\deploy.ps1 -SkipBuild   # deploy existing dist output

  Password: set $env:SONIKKODE_DEPLOY_PASSWORD to skip the prompt. Never commit it.
#>
param(
  [switch]$SkipBuild,
  [switch]$WhatIf
)

$ErrorActionPreference = 'Stop'

$ServiceUrl = 'https://win9081.site4now.net:8172/MsDeploy.axd?site=empireonemedia-001-site16'
$SiteName   = 'empireonemedia-001-site16'
$UserName   = 'empireonemedia-001'

$MsDeploy = 'C:\Program Files\IIS\Microsoft Web Deploy V3\msdeploy.exe'
if (-not (Test-Path $MsDeploy)) { throw "msdeploy.exe not found at $MsDeploy" }

Set-Location $PSScriptRoot

if (-not $SkipBuild) {
  Write-Host 'Building (production)...' -ForegroundColor Cyan
  npm run build
  if ($LASTEXITCODE -ne 0) { throw 'Build failed.' }
}

$OutDir = Join-Path $PSScriptRoot 'dist\sonikkode-angular\browser'
if (-not (Test-Path (Join-Path $OutDir 'index.html'))) { throw "Build output not found in $OutDir" }

$Password = $env:SONIKKODE_DEPLOY_PASSWORD
if (-not $Password) {
  $secure = Read-Host "Web Deploy password for $UserName" -AsSecureString
  $Password = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
    [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure))
}

$msArgs = @(
  '-verb:sync',
  "-source:contentPath=`"$OutDir`"",
  "-dest:contentPath=`"$SiteName`",computerName=`"$ServiceUrl`",userName=`"$UserName`",password=`"$Password`",authType=`"Basic`"",
  '-allowUntrusted',
  '-enableRule:AppOffline',
  '-skip:Directory=\\App_Data$'
)
if ($WhatIf) { $msArgs += '-whatif' }

Write-Host "Deploying $OutDir -> $SiteName ..." -ForegroundColor Cyan
& $MsDeploy @msArgs
if ($LASTEXITCODE -ne 0) { throw "msdeploy failed with exit code $LASTEXITCODE" }
Write-Host 'Deploy complete.' -ForegroundColor Green
