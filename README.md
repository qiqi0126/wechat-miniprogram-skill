# 微信小程序创造与制造 · WeChat Mini Program Skill

<p align="center">
  <img src="https://cdn.jsdelivr.net/gh/qiqi0126/wechat-miniprogram-skill@main/assets/icon.png" alt="WeChat Mini Program Skill icon" width="180" height="180">
</p>

<p align="center">
  <strong>从注册备案到审核上线，把微信小程序从想法做成可发布的产品 —— 一套中英双语的智能体技能。</strong><br>
  <strong>From registration and filing to review and launch — a bilingual agent skill that takes a WeChat Mini Program from idea to shippable product.</strong>
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-2563EB.svg"></a>
  <a href="CHANGELOG.md"><img alt="Version: 1.0.0" src="https://img.shields.io/badge/version-1.0.0-7C3AED.svg"></a>
  <a href="docs/ARCHITECTURE.md"><img alt="Platform" src="https://img.shields.io/badge/platform-WeChat%20DevTools-0078D6.svg"></a>
  <a href="scripts/validate.mjs"><img alt="Runtime" src="https://img.shields.io/badge/runtime-Node.js%2018%2B-5391FE.svg"></a>
  <a href="assets/templates/minimal/README.md"><img alt="Templates" src="https://img.shields.io/badge/templates-Native%20%2B%20CloudBase-512BD4.svg"></a>
  <a href="docs/TRANSLATION.md"><img alt="Docs" src="https://img.shields.io/badge/docs-bilingual%20%E4%B8%AD%2FEN-10B981.svg"></a>
</p>

<p align="center">
  <a href="#简体中文">简体中文</a> · <a href="#english">English</a> · <a href="SKILL.md">技能入口 SKILL.md</a> · <a href="references/README.md">内容地图 Content Map</a>
</p>

---

## 简体中文

### 项目简介

**微信小程序创造与制造（WeChat Mini Program Skill，技能名 `wechat-miniprogram`）** 是一套面向 DeepSeek Harness（DSH）及任何支持 `SKILL.md` + YAML front matter 运行时的可复用 **Agent Skill（智能体技能）**。它是「知识 + 脚手架」型技能，而不是可执行插件：加载后，智能体获得一套从想法到上线的完整操作手册，以及可直接复制的模板、代码片段与校验工具，用来创建、开发、调试和发布**微信小程序**。

- **完整生命周期**：账号注册与认证、小程序备案、工程搭建、WXML / WXSS / WXS / JS 语法、内置组件与 API、登录与手机号、网络与后端、云开发、微信支付 APIv3、隐私合规与审核驳回、性能优化、发布与运维、流量主变现、踩坑清单、安全、调试测试与设计交互，全部覆盖。
- **三套核心工作流**：A 从零创建一个新小程序；B 接手体检一个已有项目；C 线上故障定位、排错与恢复。
- **开箱即用的资产**：2 个可直接导入微信开发者工具运行的模板、10 个可复制的代码片段、1 个项目脚手架脚本、1 个零依赖离线校验器、跨平台安装脚本。
- **中英双语严格对齐**：所有专题、片段、模板与仓库文档都有简体中文与英文两个版本，结构一一对应，并由 CI 强制校验。
- **事实对照官方文档核对**：手机号快速验证组件计费（0.03 元/次、1000 次体验额度、部分主体与类目免费）、隐私授权同步机制、备案时间点等易变规则，均于 2026 年 12 月对照微信官方文档确认并在章内附官方链接。
- **纯 Markdown + 代码**：技能本体没有二进制依赖、没有运行时服务、没有遥测；模板是纯原生小程序，云开发模板只额外使用 `wx-server-sdk`。

> 版本：**1.0.0** · 许可证：**MIT** · 技能名：`wechat-miniprogram` · 主要语言：简体中文 / English

### 核心特性

| 能力 | 说明 |
| --- | --- |
| **17 篇深度专题（中英各 17 篇）** | 从「这个需求该不该做成小程序」到上线后的故障处置，每篇都有清单、代码或决策表；中文在 `references/`，英文镜像在 `references/en/`。 |
| **10 个可直接复制的代码片段** | 请求封装 `request.js`、静默登录 `login.js`、隐私授权弹窗、分页列表、Canvas 2D 海报、微信支付完整调用、订阅消息、分包与预下载、骨架屏、头像昵称填写；Markdown 片段均提供英文版。 |
| **2 个可运行模板** | `minimal`：mock 数据、离线可编译，含 tabBar、三态列表、个人中心、请求与登录基础设施；`cloudbase`：云函数 + 数据库 + `openid` 身份示例。 |
| **脚手架脚本** | `scripts/new-project.ps1` 复制所选模板到目标目录，并替换项目名、AppID 等占位内容；不传 AppId 时使用 `touristappid` 游客模式（只能预览，不能上传）。 |
| **安装脚本** | `scripts/install.ps1`（Windows）与 `scripts/install.sh`（macOS / Linux）把技能安装到 `~/.dsh/skills/wechat-miniprogram`；默认拒绝覆盖已有安装，需显式 `-Force` / `--force`。 |
| **离线校验器** | `scripts/validate.mjs` 零依赖运行：检查 front matter、JSON 解析、`node --check` JS 语法、双语结构对齐、相对链接、密钥启发式扫描、版本一致性与模板自包含。 |
| **三条硬约束内建** | 密钥永不进客户端；登录态只在服务端建立；`wx.request` 域名必须预先在公众平台配置为 HTTPS。 |
| **合规与审核清单** | 备案、隐私保护指引与授权、服务类目与资质、审核驳回清单、内容安全、推广红线与申诉路径，全部整理为可勾选的工程清单。 |
| **发布与增长** | 版本管理、上传、`miniprogram-ci`、提审、灰度、回滚、监控、埋点、交接，以及流量主广告、电商、虚拟支付、分享、小程序码与订阅消息。 |
| **仓库卫生与自动化** | GitHub Actions 每次 push / PR 运行同一套校验；提供双语 Issue 模板、PR 模板、贡献指南、安全策略、行为准则与支持说明。 |
| **零 npm 运行时依赖** | 校验器只用 Node.js 内置模块；模板为纯原生小程序，云开发模板仅使用 `wx-server-sdk`；不需要安装依赖即可验证仓库。 |

### 实测验证摘要

在本地使用 Node.js 运行离线校验器，结果如下：

```text
wechat-miniprogram skill — repository validation
--------------------------------------------------
  SKILL.md: {"name":"wechat-miniprogram","descriptionLength":130}
  SKILL.en.md: {"name":"wechat-miniprogram","descriptionLength":443}
  jsonFiles: 12
  jsFiles: 14
  bilingualPairs: 29
  localLinksChecked: 200
  secretPatternHits: 0
  version: 1.0.0
  templatesChecked: 2
  totalFiles: 117
  markdownFiles: 72
--------------------------------------------------
ALL CHECKS PASSED ✓
```

- **JSON 与 JS**：12 个 JSON 文件全部可解析，14 个 JS / MJS 文件全部通过 `node --check`。
- **双语对齐**：29 组中英文档 / 片段配对通过标题、表格行与代码围栏数量一致性检查。
- **链接与密钥**：200 条本地链接全部存在；密钥启发式扫描 0 命中。
- **模板**：2 个模板的 `usingComponents`、页面四件套与本地资源均通过自包含检查。
- **CI**：GitHub Actions 的 `validate` 工作流在最近一次推送后状态为 **success**，完整日志见 [Actions](https://github.com/qiqi0126/wechat-miniprogram-skill/actions)。

### 系统要求 / Requirements

- **智能体运行时**：DeepSeek Harness，或任何支持读取带 YAML front matter 的 `SKILL.md` 的运行时
- **运行模板**：微信开发者工具（稳定版）与已注册的小程序 AppID；本地预览可用 `touristappid`
- **云开发模板**：一个已开通的云开发环境 ID，并已上传 `login` 云函数
- **运行校验器与安装 / 脚手架脚本**：Node.js 18 及以上；`scripts/new-project.ps1` 与 `scripts/install.ps1` 需要 PowerShell 7（`pwsh`），`scripts/install.sh` 需要 bash
- **后端**：`minimal` 模板不需要后端（内置 mock 数据）；生产环境使用你自己的 API 或云开发
- **无需安装依赖**：校验器与模板不要求 `npm install`；无需 Python、数据库或额外服务

> 本仓库是独立社区知识资源，不是腾讯官方产品；「微信」「Weixin」「WeChat」等商标归腾讯所有。

### 安装与启用

#### 方式 A：克隆到 DeepSeek Harness 技能目录（推荐）

目录名必须为技能名 `wechat-miniprogram`：

```powershell
# Windows PowerShell
git clone https://github.com/qiqi0126/wechat-miniprogram-skill.git "$env:USERPROFILE\.dsh\skills\wechat-miniprogram"
```

```bash
# macOS / Linux
git clone https://github.com/qiqi0126/wechat-miniprogram-skill.git ~/.dsh/skills/wechat-miniprogram
```

#### 方式 B：运行安装脚本

把当前检出复制到默认技能目录；默认拒绝覆盖已有目录，需显式加 `-Force` / `--force`：

```powershell
pwsh -File scripts/install.ps1            # 可选：-Force；可选：-Target <目录>
```

```bash
bash scripts/install.sh                   # 可选：--force；可选：--target <目录>
```

#### 方式 C：在其他智能体或运行时中使用

让智能体读取 [`SKILL.md`](SKILL.md)（中文）或 [`SKILL.en.md`](SKILL.en.md)（英文），或把本目录按目标运行时的技能格式转换。内容全部为 Markdown + 代码，没有二进制依赖。

#### 方式 D：不用智能体，直接使用模板

把 `assets/templates/minimal` 复制到任意目录，用微信开发者工具「导入项目」打开并编译即可；`assets/templates/cloudbase` 还需要开通云开发环境并上传 `login` 云函数（步骤见其 README）。也可以运行 `scripts/new-project.ps1` 自动完成复制与占位替换。

启用确认：打开一个新的 DSH 会话，可用技能列表中会出现 `wechat-miniprogram`；直接要求智能体使用 `wechat-miniprogram` 技能即可验证是否加载成功。

### 快速开始

```powershell
# 1) 克隆并安装技能（Windows）
git clone https://github.com/qiqi0126/wechat-miniprogram-skill.git "$env:USERPROFILE\.dsh\skills\wechat-miniprogram"
pwsh -File "$env:USERPROFILE\.dsh\skills\wechat-miniprogram\scripts\install.ps1" -Force

# 2) 从 minimal 模板生成一个新项目（不传 -AppId 时默认游客模式 touristappid）
pwsh -File scripts/new-project.ps1 -Name my-mp -Template minimal -AppId wx1234567890abcdef

# 3) 用微信开发者工具「导入项目」打开 ./my-mp，填入自己的 AppID 并编译

# 4) 离线校验仓库（零依赖，无需 npm install）
node scripts/validate.mjs
```

在智能体会话中可以直接描述任务：

| 任务 | 中文提问示例 | English example |
| --- | --- | --- |
| 从零创建 | 用 wechat-miniprogram 技能帮我做一个点单小程序，从注册到上线一步步来 | Use the wechat-miniprogram skill to build a food-ordering Mini Program, step by step from registration to launch |
| 起项目骨架 | 用 minimal 模板起个项目，接上我的登录接口 | Scaffold a project from the minimal template and wire it to my login API |
| 排查问题 | 这个小程序真机白屏，帮我看下可能的原因 | My Mini Program is blank on a real device — help me find the cause |
| 提审前自检 | 帮我按审核驳回清单自检这个版本 | Run the review-rejection checklist against my build |
| 性能优化 | 我的小程序启动要 4 秒，怎么优化到 2 秒内 | Startup takes 4 s — how do I get it under 2 s? |
| 接支付 | 帮我接微信支付 v3，含回调验签和幂等 | Integrate WeChat Pay APIv3 with callback verification and idempotency |
| 界面设计 | 用设计 token 和状态组件把首页重做一遍 | Redesign the home page with your design tokens and state components |

### 命令速览

| 分类 | 命令 / 入口 | 作用 |
| --- | --- | --- |
| 安装 | `pwsh -File scripts/install.ps1` | 复制技能到 `%USERPROFILE%\.dsh\skills\wechat-miniprogram`（可 `-Force`、`-Target`） |
| 安装 | `bash scripts/install.sh` | macOS / Linux 安装到 `~/.dsh/skills/wechat-miniprogram`（可 `--force`、`--target`） |
| 脚手架 | `pwsh -File scripts/new-project.ps1 -Name <名称> -Template minimal\|cloudbase -AppId <AppID>` | 复制模板到目标目录并替换占位内容（不传 AppId 使用 `touristappid`） |
| 校验 | `node scripts/validate.mjs` 或 `npm test` / `npm run validate` | 运行全套离线仓库校验 |
| 技能入口 | `SKILL.md` / `SKILL.en.md` | 中文 / 英文技能入口，供 DSH 或其他运行时加载 |
| 专题 | `references/` 与 `references/en/` | 17 篇中英对照深度专题，索引见 `references/README.md` |
| 片段 | `assets/snippets/` 与 `assets/snippets/en/` | 10 个可直接复制的代码片段 |
| 模板 | `assets/templates/minimal/`、`assets/templates/cloudbase/` | 2 个可直接导入微信开发者工具的项目模板 |
| 文档 | `docs/ARCHITECTURE.md`、`docs/TRANSLATION.md` | 架构说明与双语语言对照 |
| 自动化 | `.github/workflows/validate.yml` | push / PR 自动运行校验器 |

### 架构总览

```text
┌──────────────────────────────────────────────────────────┐
│  SKILL.md / SKILL.en.md                                  │  ← 入口：铁律、任务定位表、三套工作流
├──────────────────────────────────────────────────────────┤
│  references/（中文 17 篇）  ⇄  references/en/（英文 17 篇）｜  ← 深度专题
├──────────────────────────────────────────────────────────┤
│  assets/snippets/  ⇄  assets/snippets/en/                │  ← 独立代码配方
├──────────────────────────────────────────────────────────┤
│  assets/templates/minimal/ · cloudbase/                  │  ← 可运行项目模板
├──────────────────────────────────────────────────────────┤
│  scripts/（脚手架、安装脚本、离线校验器）                    │  ← 工具链
├──────────────────────────────────────────────────────────┤
│  docs/ · README · CONTRIBUTING · SECURITY · CI           │  ← 仓库规范与自动化
└──────────────────────────────────────────────────────────┘
```

- **`SKILL.md` / `SKILL.en.md`**：技能入口，包含十条硬约束、30 秒任务定位表与三套工作流（从零创建 / 接手体检 / 排错恢复）；`SKILL.md` 的 YAML front matter 声明技能名 `wechat-miniprogram` 与中文触发描述。
- **`references/` 与 `references/en/`**：17 篇中文专题与 17 篇结构一致的英文译本；每章自包含，交叉引用使用行内代码路径，易变事实附微信官方文档链接。
- **`assets/snippets/`**：片段假定存在 `utils/request.js`、`utils/auth.js` 与 `config/env.js`；域名、模板 ID、广告位 ID 均为占位符。
- **`assets/templates/`**：`minimal` 不需要后端与云环境；`cloudbase` 需要云开发环境与已上传的 `login` 云函数，并用 `cloud.getWXContext()` 识别身份。
- **`scripts/`**：`new-project.ps1` 脚手架、`install.ps1` / `install.sh` 安装脚本、`validate.mjs` 离线校验器。
- 详细设计目标、分层与校验流水线见 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)；中英篇目对照见 [docs/TRANSLATION.md](docs/TRANSLATION.md)。

### 安全与可靠性

- **密钥永不进客户端**：AppSecret、商户号 APIv3 密钥、证书私钥只能存在于服务端或云函数；客户端只持有 AppID。校验器的密钥启发式扫描当前为 **0 命中**。
- **登录态只在服务端建立**：`wx.login` 的 code 必须由后端换取 `openid` / `session_key`，不把 `session_key` 下发到前端；`assets/snippets/login.js` 提供静默登录与并发去重范式。
- **域名与隐私硬检查**：请求域名必须为已在公众平台配置的 HTTPS 域名；调用隐私接口前必须同步《小程序用户隐私保护指引》声明，否则接口会被静默禁用。
- **占位符策略**：仓库内所有域名（`example.com`）、AppID（`wx1234567890abcdef`、`touristappid`）、模板 ID、广告位 ID、密钥、令牌均为占位符，不包含真实凭据。
- **离线校验与 CI 门禁**：`scripts/validate.mjs` 检查 front matter 与名称一致性、JSON / JS 语法、双语结构对齐、相对链接存在性、密钥扫描、版本一致性、模板自包含与技能目录可独立复制；GitHub Actions 在每次 push / PR 强制执行。
- **不执行外部动作的纯知识技能**：DSH 侧没有可执行插件代码；模板与脚本都是普通文件，由开发者审阅后复制、导入或运行。
- **合规边界**：合规章节是工程检查清单，不构成法律意见；平台计费、审核与 API 规则会变化，上线前必须以章内官方文档链接为准重新核对。

### 目录结构

```text
wechat-miniprogram-skill/
├── SKILL.md                  # 中文技能入口（DSH 默认加载）
├── SKILL.en.md               # 英文技能入口
├── README.md                 # 本文件（中英双语总览）
├── LICENSE                   # MIT 许可证
├── CHANGELOG.md              # 变更日志（中英双语）
├── CONTRIBUTING.md           # 贡献指南（中英双语）
├── SECURITY.md               # 安全策略（中英双语）
├── CODE_OF_CONDUCT.md        # 行为准则（中英双语）
├── SUPPORT.md                # 支持说明（中英双语）
├── package.json              # 元数据与 validate / test 脚本（无运行时依赖）
├── assets/
│   ├── icon.png              # 512×512 技能图标
│   ├── snippets/             # 10 个中文代码片段
│   │   └── en/               # Markdown 片段的英文版
│   └── templates/
│       ├── minimal/          # 可运行原生模板（mock 数据、三态列表、登录）
│       └── cloudbase/        # 可运行云开发模板（云函数 + 数据库 + openid）
├── references/               # 17 篇中文深度专题
│   ├── README.md             # 双语章节目录
│   ├── 00-从零到上线.md … 16-设计与交互.md
│   └── en/                   # 17 篇英文专题（结构镜像）
├── scripts/
│   ├── new-project.ps1       # 模板 → 项目脚手架
│   ├── validate.mjs          # 零依赖离线仓库校验器
│   ├── install.ps1           # Windows 安装脚本
│   └── install.sh            # macOS / Linux 安装脚本
├── docs/
│   ├── ARCHITECTURE.md       # 架构与校验流水线（中英双语）
│   ├── TRANSLATION.md        # 语言与翻译对照（中英双语）
│   └── LICENSE.zh-CN.md      # MIT 许可证中文参考译文
└── .github/
    ├── ISSUE_TEMPLATE/       # bug_report / feature_request / config
    ├── PULL_REQUEST_TEMPLATE.md
    └── workflows/validate.yml
```

### 文档索引

| 文档 | 内容 | 语言 |
| --- | --- | --- |
| [SKILL.md](SKILL.md) | 技能入口：十条铁律、任务定位表、三套工作流与官方文档索引 | 简体中文（[英文入口](SKILL.en.md)） |
| [references/README.md](references/README.md) | 17 篇专题的双语章节目录与阅读建议 | 中英双语 |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | 设计目标、分层、模板约定与 8 步校验流水线 | 中英双语 |
| [docs/TRANSLATION.md](docs/TRANSLATION.md) | 中英文档、片段与专题的逐项语言映射 | 中英双语 |
| [assets/snippets/README.md](assets/snippets/README.md) | 10 个片段清单、放置位置与约定 | 中文（[English](assets/snippets/en/README.md)） |
| [assets/templates/minimal/README.md](assets/templates/minimal/README.md) | `minimal` 模板结构、运行方式与 mock 数据说明 | 中英双语 |
| [assets/templates/cloudbase/README.md](assets/templates/cloudbase/README.md) | `cloudbase` 模板部署步骤（环境 ID、`login` 云函数、数据库） | 中英双语 |
| [CHANGELOG.md](CHANGELOG.md) | 版本历史、发布前修正与已核对事实 | 中英双语 |
| [CONTRIBUTING.md](CONTRIBUTING.md) | 贡献流程、双语同步约定与文档规范 | 中英双语 |
| [SECURITY.md](SECURITY.md) | 密钥处理、漏洞报告与安全边界 | 中英双语 |
| [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | 社区行为准则 | 中英双语 |
| [SUPPORT.md](SUPPORT.md) | 获取支持的渠道与提问模板 | 中英双语 |
| [docs/LICENSE.zh-CN.md](docs/LICENSE.zh-CN.md) | MIT 许可证中文参考译文 | 中文 |

### 开发与测试

```powershell
# 离线校验（Node.js ≥ 18，无需 npm install）
node scripts/validate.mjs
npm test

# 从 minimal 模板生成新项目（不传 -AppId 时使用 touristappid）
pwsh -File scripts/new-project.ps1 -Name my-mp -Template minimal -AppId wx1234567890abcdef

# 从 cloudbase 模板生成新项目
pwsh -File scripts/new-project.ps1 -Name my-cloud -Template cloudbase

# 安装到当前用户的 DSH 技能目录
pwsh -File scripts/install.ps1
```

```bash
# macOS / Linux 安装
bash scripts/install.sh
```

- **CI**：`.github/workflows/validate.yml` 在 push 与 pull request 时运行 `node scripts/validate.mjs`，与本地校验完全一致。
- **校验内容**：SKILL front matter 与技能名一致性、JSON 解析、`node --check`、双语标题/表格行/代码围栏对齐、相对链接存在性、密钥启发式扫描、版本一致性（`package.json`、`CHANGELOG.md`、README 版本）、模板自包含与技能目录可独立复制。
- **修改文档时**：中英文对应文件必须同步更新；修改 `SKILL.md` front matter 时同步检查 `SKILL.en.md`、`package.json`、`CHANGELOG.md` 与 README 徽章中的版本号。

### 已知限制与注意事项

- **平台规则会变**：微信平台的计费、备案、审核、组件与 API 规则更新频繁。仓库事实于 2026 年 12 月对照官方文档核对；上线前请以各章给出的官方文档链接为准重新确认。
- **模板需要微信开发者工具**：校验器只能验证 JSON / JS 语法、结构和自包含性，不能替代在微信开发者工具中的实际编译、真机调试与提审，也不能保证具体类目一定通过审核。
- **账号能力受主体与类目限制**：个人主体不能做支付、电商且类目受限；商业化通常需要企业主体与微信认证；具体资质以微信公众平台要求为准。
- **云开发模板有额外前置条件**：需要开通云开发环境、填写环境 ID 并上传 `login` 云函数；未配置时只能作为代码参考。
- **PowerShell 脚本需 PowerShell 7**：`scripts/new-project.ps1` 与 `scripts/install.ps1` 需要 `pwsh`；Windows PowerShell 5.1 不在支持范围内。
- **示例均为占位符**：所有域名、AppID、模板 ID、广告位 ID、密钥与令牌都是示例值；切勿把真实密钥写入仓库或客户端。
- **非腾讯官方**：本仓库是独立社区知识资源，与腾讯官方无关；「微信」「Weixin」「WeChat」等商标归腾讯所有。
- **不构成法律或合规担保**：合规章节是工程检查清单，不构成法律意见；平台审核、备案、计费与处罚结果由平台依法依规决定。

### 贡献与反馈

欢迎提交 Issue 与 Pull Request。提交前请阅读 [CONTRIBUTING.md](CONTRIBUTING.md) 与 [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)，并确保中文与英文文档同步更新；遇到问题可先看 [SUPPORT.md](SUPPORT.md)。若发现真实密钥泄漏、凭据滥用或绕过平台安全机制的问题，请按 [SECURITY.md](SECURITY.md) 私下报告，不要为敏感信息开公开 Issue。功能建议与 Bug 请优先使用 [Issue 模板](.github/ISSUE_TEMPLATE/bug_report.md)。

### 许可证

本项目采用 [MIT License](LICENSE) 开源，另附 [MIT 许可证中文参考译文](docs/LICENSE.zh-CN.md)。Copyright © 2026 qiqi0126。

### 免责声明

本仓库是面向微信小程序开发的独立知识资源与工程脚手架，不是腾讯或微信官方产品，也不构成法律、财税、合规或商业建议。平台规则、接口能力、计费标准与审核结果可能随时变化，使用者应自行对照微信公众平台最新官方文档核验，并对自己的小程序、账号、资质、内容与运营行为负责。作者不对因使用本技能、模板、片段或脚本导致的审核失败、账号处罚、数据丢失或任何其他损失承担责任。

---

## English

### Overview

**WeChat Mini Program Skill (`wechat-miniprogram`)** is a reusable **Agent Skill** for DeepSeek Harness (DSH) and any runtime that reads `SKILL.md` with YAML front matter. It is a knowledge-and-scaffolding skill, not an executable plugin: once loaded, the agent gains a structured playbook from idea to launch, plus copy-ready templates, code snippets and verification tooling for creating, developing, debugging and shipping **WeChat Mini Programs**.

- **Full lifecycle coverage**: account registration and certification, Mini Program filing (备案), project setup, WXML / WXSS / WXS / JS syntax, built-in components and APIs, login and phone number, networking and backend, Cloud Development, WeChat Pay APIv3, privacy compliance and review rejections, performance, release and operations, Traffic Master monetization, pitfalls, security, debugging and testing, and design and interaction.
- **Three core workflows**: A build from zero; B audit an existing project; C debug and recover from failures.
- **Ready-to-use assets**: 2 runnable templates that import straight into WeChat DevTools, 10 copy-ready snippets, a project scaffolder, a zero-dependency offline validator and cross-platform installers.
- **Strict Chinese/English parity**: every reference chapter, snippet, template and repository document exists in both Simplified Chinese and English with mirrored structure, enforced by CI.
- **Fact-checked against official docs**: phone-number component billing (0.03 CNY per successful call, 1,000 trial quota, free tiers for specified categories), privacy authorization sync, and filing deadlines were verified against official WeChat documentation in December 2026, with official links cited in each chapter.
- **Plain Markdown + code**: the skill itself has no binary dependency, runtime service or telemetry; templates are pure native Mini Programs, and the Cloud Development template only adds `wx-server-sdk`.

> Version: **1.0.0** · License: **MIT** · Skill name: `wechat-miniprogram` · Main languages: Simplified Chinese / English

### Key Features

| Capability | Details |
| --- | --- |
| **17 deep-dive references** | Chinese originals in `references/` and a structurally identical English mirror in `references/en/`; each chapter ends with checklists, code or decision tables. |
| **10 copy-ready snippets** | Request wrapper `request.js`, silent login `login.js`, privacy authorization popup, paginated list, Canvas 2D poster, complete WeChat Pay flow, subscription messages, subpackages and pre-download, skeleton screens, and avatar/nickname capture; Markdown snippets ship with English editions. |
| **2 runnable templates** | `minimal`: mock data, compiles offline, tabBar, three-state list, profile page, request/login infrastructure; `cloudbase`: cloud function + database + `openid` identity example. |
| **Scaffolder** | `scripts/new-project.ps1` copies the chosen template into a destination and replaces project name, AppID and other placeholders; omitting AppId uses `touristappid` tourist mode (preview only, cannot upload). |
| **Installers** | `scripts/install.ps1` (Windows) and `scripts/install.sh` (macOS / Linux) install into `~/.dsh/skills/wechat-miniprogram`; existing installations are never overwritten without explicit `-Force` / `--force`. |
| **Offline validator** | `scripts/validate.mjs` runs with zero dependencies: front matter, JSON parsing, `node --check` JS syntax, bilingual structural parity, relative links, secret heuristics, version consistency and template self-containment. |
| **Three hard rules built in** | Secrets never enter the client; sessions are established only on the server; `wx.request` domains must be pre-configured as HTTPS in the Mini Program admin console. |
| **Compliance and review checklist** | Filing, privacy guidelines and authorization, service categories and qualifications, rejection checklist, content security, promotion red lines and appeals — all turned into actionable engineering checklists. |
| **Release and growth** | Versioning, upload, `miniprogram-ci`, review submission, staged rollout, rollback, monitoring, analytics and handover, plus Traffic Master ads, e-commerce, virtual payment, sharing, Mini Program codes and subscription messages. |
| **Repository hygiene and automation** | GitHub Actions runs the same validator on every push and PR; bilingual issue templates, PR template, contributing guide, security policy, code of conduct and support guide are included. |
| **Zero npm runtime dependencies** | The validator uses only Node.js built-ins; templates are pure native Mini Programs and the Cloud Development template only adds `wx-server-sdk`; no `npm install` is needed to verify the repository. |

### Verified Test Summary

Running the offline validator locally with Node.js produced:

```text
wechat-miniprogram skill — repository validation
--------------------------------------------------
  SKILL.md: {"name":"wechat-miniprogram","descriptionLength":130}
  SKILL.en.md: {"name":"wechat-miniprogram","descriptionLength":443}
  jsonFiles: 12
  jsFiles: 14
  bilingualPairs: 29
  localLinksChecked: 200
  secretPatternHits: 0
  version: 1.0.0
  templatesChecked: 2
  totalFiles: 117
  markdownFiles: 72
--------------------------------------------------
ALL CHECKS PASSED ✓
```

- **JSON and JS**: all 12 JSON files parse; all 14 JS / MJS files pass `node --check`.
- **Bilingual parity**: 29 Chinese/English document and snippet pairs pass heading, table-row and code-fence parity checks.
- **Links and secrets**: all 200 local links resolve; secret heuristic scan reports 0 hits.
- **Templates**: both templates pass self-containment checks for `usingComponents`, page file sets and local assets.
- **CI**: the GitHub Actions `validate` workflow completed with **success** on the latest push — see [Actions](https://github.com/qiqi0126/wechat-miniprogram-skill/actions).

### 系统要求 / Requirements

- **Agent runtime**: DeepSeek Harness, or any runtime that reads `SKILL.md` with YAML front matter
- **Running templates**: WeChat DevTools (stable channel) and a registered Mini Program AppID; `touristappid` works for local preview
- **Cloud template**: an activated Cloud Development environment ID plus the uploaded `login` cloud function
- **Validator and install/scaffold scripts**: Node.js 18 or newer; `scripts/new-project.ps1` and `scripts/install.ps1` require PowerShell 7 (`pwsh`); `scripts/install.sh` requires bash
- **Backend**: `minimal` needs none (mock data); production uses your own API or Cloud Development
- **No dependency install**: neither the validator nor the templates require `npm install`, Python, a database or extra services

> This repository is an independent community knowledge resource, not a Tencent official product. “WeChat”, “Weixin” and “微信” are trademarks of Tencent.

### Installation

#### Option A — Clone into the DeepSeek Harness skills directory (recommended)

The folder name must equal the skill name `wechat-miniprogram`:

```powershell
# Windows PowerShell
git clone https://github.com/qiqi0126/wechat-miniprogram-skill.git "$env:USERPROFILE\.dsh\skills\wechat-miniprogram"
```

```bash
# macOS / Linux
git clone https://github.com/qiqi0126/wechat-miniprogram-skill.git ~/.dsh/skills/wechat-miniprogram
```

#### Option B — Run the installer

Copies the current checkout into the default skills directory and refuses to overwrite without `-Force` / `--force`:

```powershell
pwsh -File scripts/install.ps1            # optional: -Force; optional: -Target <dir>
```

```bash
bash scripts/install.sh                   # optional: --force; optional: --target <dir>
```

#### Option C — Use with another agent or runtime

Point the agent at [`SKILL.md`](SKILL.md) (Chinese) or [`SKILL.en.md`](SKILL.en.md) (English), or convert this folder into your runtime's skill format. Everything is plain Markdown and code with no binary dependency.

#### Option D — Use the templates without an agent

Copy `assets/templates/minimal` anywhere and open it with **Import Project** in WeChat DevTools to compile. `assets/templates/cloudbase` additionally needs a Cloud Development environment and the uploaded `login` cloud function (see its README). Alternatively run `scripts/new-project.ps1` to copy and substitute placeholders automatically.

To confirm activation, open a new DSH session: `wechat-miniprogram` appears in the available skills list; ask the agent to use the `wechat-miniprogram` skill.

### Quick Start

```powershell
# 1) Clone and install the skill (Windows)
git clone https://github.com/qiqi0126/wechat-miniprogram-skill.git "$env:USERPROFILE\.dsh\skills\wechat-miniprogram"
pwsh -File "$env:USERPROFILE\.dsh\skills\wechat-miniprogram\scripts\install.ps1" -Force

# 2) Scaffold a new project from the minimal template (omitting -AppId uses touristappid)
pwsh -File scripts/new-project.ps1 -Name my-mp -Template minimal -AppId wx1234567890abcdef

# 3) Import ./my-mp in WeChat DevTools, fill in your own AppID and compile

# 4) Validate the repository offline (zero dependencies, no npm install)
node scripts/validate.mjs
```

In an agent session, describe your task directly:

| Task | English example prompt | 中文提问示例 |
| --- | --- | --- |
| Build from scratch | Use the wechat-miniprogram skill to build a food-ordering Mini Program, step by step from registration to launch | 用 wechat-miniprogram 技能帮我做一个点单小程序，从注册到上线一步步来 |
| Scaffold a project | Scaffold a project from the minimal template and wire it to my login API | 用 minimal 模板起个项目，接上我的登录接口 |
| Fix a bug | My Mini Program is blank on a real device — help me find the cause | 这个小程序真机白屏，帮我看下可能的原因 |
| Pre-review self-check | Run the review-rejection checklist against my build | 帮我按审核驳回清单自检这个版本 |
| Performance | Startup takes 4 s — how do I get it under 2 s? | 我的小程序启动要 4 秒，怎么优化到 2 秒内 |
| Payment | Integrate WeChat Pay APIv3 with callback verification and idempotency | 帮我接微信支付 v3，含回调验签和幂等 |
| Design polish | Redesign the home page with your design tokens and state components | 用设计 token 和状态组件把首页重做一遍 |

### Command Overview

| Category | Command / entry | Purpose |
| --- | --- | --- |
| Install | `pwsh -File scripts/install.ps1` | Copy the skill to `%USERPROFILE%\.dsh\skills\wechat-miniprogram` (supports `-Force`, `-Target`) |
| Install | `bash scripts/install.sh` | Install to `~/.dsh/skills/wechat-miniprogram` on macOS / Linux (supports `--force`, `--target`) |
| Scaffold | `pwsh -File scripts/new-project.ps1 -Name <name> -Template minimal\|cloudbase -AppId <AppID>` | Copy a template and replace placeholders (omitting AppId uses `touristappid`) |
| Validate | `node scripts/validate.mjs` or `npm test` / `npm run validate` | Run the complete offline repository validation |
| Skill entry | `SKILL.md` / `SKILL.en.md` | Chinese / English skill entry for DSH or other runtimes |
| References | `references/` and `references/en/` | 17 bilingual deep-dive chapters; index in `references/README.md` |
| Snippets | `assets/snippets/` and `assets/snippets/en/` | 10 copy-ready code snippets |
| Templates | `assets/templates/minimal/`, `assets/templates/cloudbase/` | 2 runnable templates for WeChat DevTools |
| Docs | `docs/ARCHITECTURE.md`, `docs/TRANSLATION.md` | Architecture notes and bilingual language map |
| Automation | `.github/workflows/validate.yml` | Runs the validator on every push and pull request |

### Architecture Overview

```text
┌──────────────────────────────────────────────────────────┐
│  SKILL.md / SKILL.en.md                                  │  ← entry: hard rules, routing table, 3 workflows
├──────────────────────────────────────────────────────────┤
│  references/ (zh, 17)  ⇄  references/en/ (en, 17)        │  ← deep-dive chapters
├──────────────────────────────────────────────────────────┤
│  assets/snippets/  ⇄  assets/snippets/en/                │  ← standalone code recipes
├──────────────────────────────────────────────────────────┤
│  assets/templates/minimal/ · cloudbase/                  │  ← runnable project templates
├──────────────────────────────────────────────────────────┤
│  scripts/ (scaffolder, installers, offline validator)    │  ← tooling
├──────────────────────────────────────────────────────────┤
│  docs/ · README · CONTRIBUTING · SECURITY · CI           │  ← repository hygiene & automation
└──────────────────────────────────────────────────────────┘
```

- **`SKILL.md` / `SKILL.en.md`**: entry point with ten hard rules, a 30-second task routing table and three workflows (build from zero / audit / debug and recover); the YAML front matter declares the skill name `wechat-miniprogram` and its Chinese trigger description.
- **`references/` and `references/en/`**: 17 Chinese chapters and 17 structurally identical English translations; each chapter is self-contained, cross-references use inline code paths, and volatile facts cite official WeChat docs.
- **`assets/snippets/`**: snippets assume `utils/request.js`, `utils/auth.js` and `config/env.js`; domains, template IDs and ad unit IDs are placeholders.
- **`assets/templates/`**: `minimal` needs no backend or cloud environment; `cloudbase` requires a Cloud Development environment and the uploaded `login` cloud function and identifies users with `cloud.getWXContext()`.
- **`scripts/`**: `new-project.ps1` scaffolder, `install.ps1` / `install.sh` installers, `validate.mjs` offline validator.
- See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for design goals, layers and the validation pipeline, and [docs/TRANSLATION.md](docs/TRANSLATION.md) for the Chinese/English chapter map.

### Security & Reliability

- **Secrets never enter the client**: AppSecret, WeChat Pay APIv3 keys and certificate private keys belong only on the server or in cloud functions; the client only holds the AppID. The validator's secret heuristic scan currently reports **0 hits**.
- **Sessions are established only server-side**: the code from `wx.login` must be exchanged by the backend for `openid` / `session_key`; `session_key` is never sent to the client. `assets/snippets/login.js` provides a silent-login pattern with concurrency deduplication.
- **Domain and privacy hard checks**: request domains must be HTTPS and pre-configured in the admin console; privacy APIs require matching declarations in the Privacy Protection Guidelines or they are silently disabled.
- **Placeholder policy**: every domain (`example.com`), AppID (`wx1234567890abcdef`, `touristappid`), template ID, ad unit ID, key and token in the repository is a placeholder — no real credentials are included.
- **Offline validation and CI gate**: `scripts/validate.mjs` checks front matter and name consistency, JSON / JS syntax, bilingual parity, relative links, secrets, version consistency, template self-containment and that the skill folder can be copied out as a self-contained directory. GitHub Actions enforces it on every push and PR.
- **A knowledge skill with no external actions**: there is no executable plugin code on the DSH side; templates and scripts are plain files that developers review before copying, importing or running.
- **Compliance boundary**: compliance chapters are engineering checklists, not legal advice; billing, review and API rules change, so re-verify official links before shipping.

### Repository Layout

```text
wechat-miniprogram-skill/
├── SKILL.md                  # Chinese skill entry (loaded by DSH)
├── SKILL.en.md               # English skill entry
├── README.md                 # This file (bilingual overview)
├── LICENSE                   # MIT License
├── CHANGELOG.md              # Changelog (bilingual)
├── CONTRIBUTING.md           # Contributing guide (bilingual)
├── SECURITY.md               # Security policy (bilingual)
├── CODE_OF_CONDUCT.md        # Code of conduct (bilingual)
├── SUPPORT.md                # Support guide (bilingual)
├── package.json              # Metadata and validate / test scripts (no runtime dependencies)
├── assets/
│   ├── icon.png              # 512×512 skill icon
│   ├── snippets/             # 10 Chinese snippets
│   │   └── en/               # English editions of Markdown snippets
│   └── templates/
│       ├── minimal/          # Runnable native template (mock data, three-state list, login)
│       └── cloudbase/        # Runnable Cloud Development template (cloud function + database + openid)
├── references/               # 17 Chinese deep-dive chapters
│   ├── README.md             # Bilingual chapter index
│   ├── 00-从零到上线.md … 16-设计与交互.md
│   └── en/                   # 17 English chapters (mirrored structure)
├── scripts/
│   ├── new-project.ps1       # Template → project scaffolder
│   ├── validate.mjs          # Zero-dependency offline validator
│   ├── install.ps1           # Windows installer
│   └── install.sh            # macOS / Linux installer
├── docs/
│   ├── ARCHITECTURE.md       # Architecture and validation pipeline (bilingual)
│   ├── TRANSLATION.md        # Language and translation map (bilingual)
│   └── LICENSE.zh-CN.md      # Chinese reference translation of MIT
└── .github/
    ├── ISSUE_TEMPLATE/       # bug_report / feature_request / config
    ├── PULL_REQUEST_TEMPLATE.md
    └── workflows/validate.yml
```

### Documentation Index

| Document | Contents | Language |
| --- | --- | --- |
| [SKILL.md](SKILL.md) | Skill entry: ten hard rules, routing table, three workflows and official documentation index | Chinese ([English entry](SKILL.en.md)) |
| [references/README.md](references/README.md) | Bilingual index and reading guidance for all 17 chapters | 中文 + English |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Design goals, layers, template contracts and the 8-step validation pipeline | 中文 + English |
| [docs/TRANSLATION.md](docs/TRANSLATION.md) | Item-by-item language map for references, snippets and docs | 中文 + English |
| [assets/snippets/README.md](assets/snippets/README.md) | Snippet inventory, placement and conventions | Chinese ([English](assets/snippets/en/README.md)) |
| [assets/templates/minimal/README.md](assets/templates/minimal/README.md) | `minimal` template structure, how to run and mock-data notes | 中文 + English |
| [assets/templates/cloudbase/README.md](assets/templates/cloudbase/README.md) | `cloudbase` setup steps (env ID, `login` function, database) | 中文 + English |
| [CHANGELOG.md](CHANGELOG.md) | Version history, pre-release fixes and verified facts | 中文 + English |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Contribution flow, bilingual sync rules and docs conventions | 中文 + English |
| [SECURITY.md](SECURITY.md) | Secret handling, vulnerability reporting and security boundaries | 中文 + English |
| [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | Community code of conduct | 中文 + English |
| [SUPPORT.md](SUPPORT.md) | Where to get help and issue template guidance | 中文 + English |
| [docs/LICENSE.zh-CN.md](docs/LICENSE.zh-CN.md) | Chinese reference translation of the MIT License | 中文 |

### Development & Testing

```powershell
# Offline validation (Node.js ≥ 18, no npm install)
node scripts/validate.mjs
npm test

# Scaffold a project from the minimal template (omitting -AppId uses touristappid)
pwsh -File scripts/new-project.ps1 -Name my-mp -Template minimal -AppId wx1234567890abcdef

# Scaffold from the cloudbase template
pwsh -File scripts/new-project.ps1 -Name my-cloud -Template cloudbase

# Install into the current user's DSH skills directory
pwsh -File scripts/install.ps1
```

```bash
# macOS / Linux install
bash scripts/install.sh
```

- **CI**: `.github/workflows/validate.yml` runs `node scripts/validate.mjs` on every push and pull request, identical to local validation.
- **What it checks**: SKILL front matter and skill-name consistency, JSON parsing, `node --check`, bilingual heading/table-row/code-fence parity, relative link existence, secret heuristics, version consistency (`package.json`, `CHANGELOG.md`, README version), template self-containment and self-contained skill copying.
- **When editing docs**: update Chinese and English counterparts together; when changing `SKILL.md` front matter, also check `SKILL.en.md`, `package.json`, `CHANGELOG.md` and the README version.

### Known Limitations

- **Platform rules change**: WeChat billing, filing, review, component and API rules are updated frequently. Facts here were checked against official docs in December 2026; always re-verify through the official links inside each chapter before shipping.
- **Templates require WeChat DevTools**: the validator only proves JSON / JS syntax, structure and self-containment; it does not replace real compilation in WeChat DevTools, real-device debugging or review, and cannot guarantee approval for a specific category.
- **Account capability depends on entity and category**: individual entities cannot use payment or e-commerce and have limited categories; commercialization generally needs an enterprise entity and WeChat certification; qualifications follow the WeChat admin console requirements.
- **Cloud template has extra prerequisites**: it needs an activated Cloud Development environment, an environment ID and the uploaded `login` cloud function; otherwise it serves only as code reference.
- **PowerShell scripts need PowerShell 7**: `scripts/new-project.ps1` and `scripts/install.ps1` require `pwsh`; Windows PowerShell 5.1 is not supported.
- **All examples are placeholders**: every domain, AppID, template ID, ad unit ID, key and token is a sample; never commit or ship real secrets.
- **Not affiliated with Tencent**: this is an independent community knowledge resource; “WeChat”, “Weixin” and “微信” belong to Tencent.
- **No legal or compliance warranty**: compliance chapters are engineering checklists, not legal advice; review, filing, billing and enforcement decisions rest with the platform under applicable rules.

### Contributing & Feedback

Issues and Pull Requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) first, and keep Chinese and English documentation in sync; see [SUPPORT.md](SUPPORT.md) for help channels. Report leaked real secrets, credential abuse or platform security bypasses privately as described in [SECURITY.md](SECURITY.md) — do not open a public issue for sensitive details. Prefer the [issue templates](.github/ISSUE_TEMPLATE/bug_report.md) for bugs and feature requests.

### License

Released under the [MIT License](LICENSE), with a [Chinese reference translation](docs/LICENSE.zh-CN.md). Copyright © 2026 qiqi0126.

### Disclaimer

This repository is an independent knowledge resource and engineering scaffold for WeChat Mini Program development. It is not a Tencent or WeChat official product and does not constitute legal, tax, compliance or business advice. Platform rules, APIs, billing and review outcomes may change at any time; users must verify against the latest official WeChat documentation and remain responsible for their Mini Programs, accounts, qualifications, content and operations. The authors accept no liability for review failures, account penalties, data loss or any other loss arising from use of this skill, templates, snippets or scripts.

---

## 更多项目 · More Projects

**qiqi0126** 持续发布 DeepSeek Harness 插件、Windows 桌面自动化、Agent 技能与独立游戏。浏览全部项目与中英双语介绍：[github.com/qiqi0126](https://github.com/qiqi0126)

**qiqi0126** keeps shipping DeepSeek Harness plugins, Windows desktop automation, agent skills and indie games. Browse every project with bilingual docs at [github.com/qiqi0126](https://github.com/qiqi0126).
