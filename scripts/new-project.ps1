<#
.SYNOPSIS
    从模板创建微信小程序项目。 | Create a WeChat Mini Program project from a template.

.DESCRIPTION
    复制 assets/templates 下的模板到目标目录，并替换 AppID、项目名等占位内容。 | Copy the template under assets/templates to the target directory and replace placeholders such as AppID and project name.
    生成完成后用微信开发者工具「导入项目」打开目标目录即可。 | After generation, open the target directory with "Import Project" in WeChat DevTools.

.EXAMPLE
    pwsh -File .\new-project.ps1 -Name my-mp -Template minimal -AppId wx1234567890abcdef

.EXAMPLE
    # 不指定 AppId 时使用游客模式（touristappid），只能预览不能上传 | When AppId is not specified, use tourist mode (touristappid); preview only, upload is disabled
    pwsh -File .\new-project.ps1 -Name demo
#>
param(
    [Parameter(Mandatory = $true)]
    [string]$Name,

    [ValidateSet('minimal', 'cloudbase')]
    [string]$Template = 'minimal',

    [string]$AppId = 'touristappid',

    [string]$Dest = ''
)

$ErrorActionPreference = 'Stop'

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$skillRoot = Split-Path -Parent $scriptDir
$templateDir = Join-Path $skillRoot "assets\templates\$Template"

if (-not (Test-Path $templateDir)) {
    Write-Error "模板不存在：$templateDir"
    exit 1
}

if ([string]::IsNullOrWhiteSpace($Dest)) {
    $Dest = Join-Path (Get-Location).Path $Name
}

if (Test-Path $Dest) {
    $existing = Get-ChildItem $Dest -Force | Select-Object -First 1
    if ($existing) {
        Write-Error "目标目录已存在且非空：$Dest"
        exit 1
    }
}

Write-Host "模板：$Template"
Write-Host "目标：$Dest"

New-Item -ItemType Directory -Path $Dest -Force | Out-Null
Copy-Item -Path (Join-Path $templateDir '*') -Destination $Dest -Recurse -Force

# 替换 project.config.json 中的 appid 与 projectname | Replace appid and projectname in project.config.json
$configPath = Join-Path $Dest 'project.config.json'
if (Test-Path $configPath) {
    $content = Get-Content $configPath -Raw -Encoding UTF8
    $content = $content -replace '"appid"\s*:\s*"[^"]*"', ('"appid": "' + $AppId + '"')
    $content = $content -replace '"projectname"\s*:\s*"[^"]*"', ('"projectname": "' + $Name + '"')
    Set-Content $configPath -Value $content -Encoding UTF8 -NoNewline
}

# 替换 README 里的占位名 | Replace the placeholder name in README
$readmePath = Join-Path $Dest 'README.md'
if (Test-Path $readmePath) {
    $readme = Get-Content $readmePath -Raw -Encoding UTF8
    $readme = $readme -replace 'minimal-mp', $Name
    Set-Content $readmePath -Value $readme -Encoding UTF8 -NoNewline
}

Write-Host ''
Write-Host '完成。下一步：' -ForegroundColor Green
Write-Host "  1. 微信开发者工具 → 导入项目 → 选择 $Dest"
Write-Host "  2. AppID 填 $AppId"
Write-Host '  3. 修改 config/env.js 里的后端域名'
Write-Host '  4. 上线前把 project.config.json 的 urlCheck 改回 true'
Write-Host ''
Write-Host '提示：使用 touristappid 时只能预览，不能真机调试付费能力与上传代码。'
