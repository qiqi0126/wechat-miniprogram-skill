<#
.SYNOPSIS
    Install the wechat-miniprogram skill into your DeepSeek Harness skills directory.
    把 wechat-miniprogram 技能安装到你的 DeepSeek Harness 技能目录。

.DESCRIPTION
    Copies this repository (excluding .git) to %USERPROFILE%\.dsh\skills\wechat-miniprogram.
    Refuses to overwrite an existing installation unless -Force is given.
    复制本仓库（排除 .git）到 %USERPROFILE%\.dsh\skills\wechat-miniprogram。
    默认拒绝覆盖已存在的安装，除非传入 -Force。

.PARAMETER Target
    Optional destination directory. Default: "$env:USERPROFILE\.dsh\skills\wechat-miniprogram"
    可选：目标目录。默认：%USERPROFILE%\.dsh\skills\wechat-miniprogram

.PARAMETER Force
    Overwrite an existing installation.
    覆盖已存在的安装。

.EXAMPLE
    pwsh -File scripts/install.ps1
    pwsh -File scripts/install.ps1 -Force
#>
param(
    [string]$Target = (Join-Path $env:USERPROFILE '.dsh\skills\wechat-miniprogram'),
    [switch]$Force
)

$ErrorActionPreference = 'Stop'
$source = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)

if (-not (Test-Path (Join-Path $source 'SKILL.md'))) {
    Write-Error "SKILL.md not found in $source — run this script from a checkout of the repository."
    exit 1
}

if ((Test-Path $Target) -and -not $Force) {
    $existing = Get-ChildItem $Target -Force -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($existing) {
        Write-Error "Destination already exists and is not empty: $Target  (use -Force to overwrite)"
        exit 1
    }
}

Write-Host "Installing skill to: $Target"
New-Item -ItemType Directory -Path $Target -Force | Out-Null

$exclude = @('.git', 'node_modules')
Get-ChildItem $source -Force | Where-Object { $exclude -notcontains $_.Name } | ForEach-Object {
    Copy-Item -Path $_.FullName -Destination $Target -Recurse -Force
}

Write-Host 'Done. Open a new DSH session and ask the agent to use the wechat-miniprogram skill.' -ForegroundColor Green
Write-Host "完成。请打开新的 DSH 会话，让智能体使用 wechat-miniprogram 技能。"
