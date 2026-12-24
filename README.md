# WeChat Mini Program Skill · 微信小程序创造与制造

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](CHANGELOG.md)
[![Language: 中文 / English](https://img.shields.io/badge/language-%E4%B8%AD%E6%96%87%20%7C%20English-orange.svg)](#-english)
[![DSH Skill](https://img.shields.io/badge/DeepSeek%20Harness-Skill-2f6fed.svg)](SKILL.md)

**English** | [简体中文](#-简体中文)

A production-grade, **bilingual (English / 简体中文)** Agent Skill that takes an AI agent from idea to launched **WeChat Mini Program** — account registration, filing, engineering, syntax, APIs, Cloud Development, WeChat Pay, compliance review, performance, release, monetization, security, testing, and design.

---

## 🇬🇧 English

### What this is

`wechat-miniprogram` is a reusable **Agent Skill** for DeepSeek Harness (DSH) and any runtime that reads `SKILL.md` + YAML front matter. It is a knowledge-and-scaffolding skill, not an executable plugin: after it is loaded, the agent gains a complete, structured playbook plus copy-ready assets for building WeChat Mini Programs.

**Skill description (from `SKILL.md`):** *Create, develop, debug, and ship WeChat Mini Programs. Covers account registration and filing, project setup, WXML/WXSS/JS syntax, built-in components and APIs, Cloud Development, WeChat Pay, login and phone number, performance optimization, privacy compliance and review rejections, Traffic Master monetization, pitfalls, and automated testing — with reusable scaffolds and code snippets.*

### Highlights

- **17 deep-dive references** spanning the whole lifecycle — from "is a Mini Program the right choice?" to post-launch incident response.
- **10 copy-ready snippets**: request wrapper, silent login, privacy popup, pagination, Canvas poster, WeChat Pay, subscription messages, subpackages, skeleton screens, avatar/nickname capture.
- **2 runnable templates**: `minimal` (works offline with mock data; three-state list, profile page, request/auth infrastructure) and `cloudbase` (cloud function + database + `openid`).
- **1 scaffolding script** that copies a template and replaces AppID / project name.
- **Bilingual**: every document exists in Simplified Chinese and English with identical structure (see [Language map](docs/TRANSLATION.md)).
- **Fact-checked**: mobile-number billing (0.03 CNY/call, 1,000 trial quota, free categories), privacy authorization sync mechanism, and filing deadlines were verified against the official WeChat documentation.
- **Self-validating**: JSON validity, JavaScript syntax, documentation links, bilingual structure parity, secret scanning, and an installable-skill package check — all runnable offline and in CI.
- **Zero runtime dependencies** for the templates: pure native Mini Program plus optional wx-server-sdk in the Cloud Development template.

### Repository layout

```text
wechat-miniprogram-skill/
├── SKILL.md                  # 中文技能入口 · Chinese skill entry (DSH loads this)
├── SKILL.en.md               # English skill entry
├── README.md                 # Bilingual overview (this file)
├── LICENSE                   # MIT
├── CHANGELOG.md              # Bilingual changelog
├── CONTRIBUTING.md           # Bilingual contribution guide
├── SECURITY.md               # Bilingual security policy
├── CODE_OF_CONDUCT.md        # Bilingual code of conduct
├── SUPPORT.md                # Bilingual support guide
├── references/               # 17 Chinese chapters
│   ├── README.md             # Bilingual chapter index
│   ├── 00-从零到上线.md … 16-设计与交互.md
│   └── en/                   # 17 English chapters (mirrored structure)
├── assets/
│   ├── snippets/             # 10 Chinese snippets
│   │   └── en/               # English editions of the Markdown snippets
│   └── templates/
│       ├── minimal/          # Runnable native template
│       └── cloudbase/        # Runnable Cloud Development template
├── scripts/
│   ├── new-project.ps1       # Template → project scaffolder
│   ├── validate.mjs          # Offline repository validator
│   ├── install.ps1           # Installer for DSH (Windows)
│   └── install.sh            # Installer for DSH (macOS / Linux)
├── docs/
│   ├── ARCHITECTURE.md       # Bilingual architecture notes
│   ├── TRANSLATION.md        # Bilingual language/translation map
│   └── LICENSE.zh-CN.md      # MIT 许可证中文参考译文
└── .github/                  # Issue templates, PR template, CI workflow
```

### Installation

**DeepSeek Harness (recommended).** Clone the repository directly into your skills directory so the folder name equals the skill name:

```powershell
# Windows PowerShell
git clone https://github.com/qiqi0126/wechat-miniprogram-skill.git "$env:USERPROFILE\.dsh\skills\wechat-miniprogram"
```

```bash
# macOS / Linux
git clone https://github.com/qiqi0126/wechat-miniprogram-skill.git ~/.dsh/skills/wechat-miniprogram
```

Or run the installer, which copies the current checkout to the default skills directory and refuses to overwrite without `-Force` / `--force`:

```powershell
pwsh -File scripts/install.ps1            # optional: -Force
```

```bash
bash scripts/install.sh                   # optional: --force
```

Open a new DSH session. The skill `wechat-miniprogram` appears in the available skills catalog. To confirm it is loaded, ask the agent to use the `wechat-miniprogram` skill.

**Other agents / runtimes.** Point the agent at `SKILL.md` (Chinese) or `SKILL.en.md` (English), or convert the folder into your runtime's skill format. The content is plain Markdown + code; there is no binary dependency.

**Use the templates without any agent.** Copy `assets/templates/minimal` to a folder, import it into WeChat DevTools, and compile. `assets/templates/cloudbase` additionally needs a Cloud Development environment (steps in its README).

### How to use it

| Task | Example prompt (中文) | Example prompt (English) |
|---|---|---|
| Build from scratch | 用 wechat-miniprogram 技能帮我做一个点单小程序，从注册到上线一步步来 | Use the wechat-miniprogram skill to build a food-ordering Mini Program, step by step from registration to launch |
| Get a project skeleton | 用 minimal 模板起个项目，接上我的登录接口 | Scaffold a project from the minimal template and wire it to my login API |
| Fix a bug | 这个小程序真机白屏，帮我看下可能的原因 | My Mini Program is blank on a real device — help me find the cause |
| Review before submission | 帮我按审核驳回清单自检这个版本 | Run the review-rejection checklist against my build |
| Improve performance | 我的小程序启动要 4 秒，怎么优化到 2 秒内 | Startup takes 4 s — how do I get it under 2 s? |
| Integrate payment | 帮我接微信支付 v3，含回调验签和幂等 | Integrate WeChat Pay APIv3 with callback signature verification and idempotency |
| Design polish | 用设计 token 和状态组件把首页重做一遍 | Redesign the home page with your design tokens and state components |

### Content map

Every chapter has a Chinese original and an English translation. Click either column.

| # | Topic | 中文 | English |
|---|---|---|---|
| 00 | From zero to launch: 8-stage schedule, deliverables, acceptance, launch checklist | [00-从零到上线](references/00-从零到上线.md) | [00-getting-started](references/en/00-getting-started.md) |
| 01 | Project structure, `app.json` fields, subpackages, npm, multi-environment config | [01-工程与配置](references/01-工程与配置.md) | [01-project-and-config](references/en/01-project-and-config.md) |
| 02 | WXML / WXSS / WXS / JS, lifecycle, `setData`, routing, events, common patterns | [02-语法速查](references/02-语法速查.md) | [02-syntax-reference](references/en/02-syntax-reference.md) |
| 03 | Built-in components, high-frequency component details, custom components, behaviors, UI libraries, Skyline | [03-组件速查](references/03-组件速查.md) | [03-components-reference](references/en/03-components-reference.md) |
| 04 | API families, call conventions, auth scopes, key APIs, frequency limits, pitfalls | [04-API速查](references/04-API速查.md) | [04-api-reference](references/en/04-api-reference.md) |
| 05 | `wx.login` → `code2session`, token design, phone number, avatar/nickname, account deletion, unionid | [05-登录与用户体系](references/05-登录与用户体系.md) | [05-login-and-user-system](references/en/05-login-and-user-system.md) |
| 06 | Domain allowlists, HTTPS, production request wrapper, services layer, upload/download, WebSocket, API conventions | [06-网络与后端](references/06-网络与后端.md) | [06-network-and-backend](references/en/06-network-and-backend.md) |
| 07 | Cloud Development: cloud functions, database & permissions, storage, Cloud Call, CloudRun, billing | [07-云开发](references/07-云开发.md) | [07-cloud-development](references/en/07-cloud-development.md) |
| 08 | WeChat Pay APIv3: prerequisites, signing, JSAPI order, payment params, callback verification & decryption, refunds, error codes | [08-微信支付](references/08-微信支付.md) | [08-wechat-pay](references/en/08-wechat-pay.md) |
| 09 | Filing (备案), privacy guidelines & authorization, categories & qualifications, rejection checklist, content security, red lines, appeals | [09-合规与审核](references/09-合规与审核.md) | [09-compliance-and-review](references/en/09-compliance-and-review.md) |
| 10 | Performance: startup, rendering, `setData`, memory, network, Audits scoring, tools, priorities | [10-性能优化](references/10-性能优化.md) | [10-performance](references/en/10-performance.md) |
| 11 | Release & operations: versions, upload, miniprogram-ci, review, staged rollout, rollback, monitoring, analytics, handover | [11-发布与运维](references/11-发布与运维.md) | [11-release-and-operations](references/en/11-release-and-operations.md) |
| 12 | Monetization & growth: Traffic Master ads, e-commerce, virtual payment, sharing, Mini Program codes, subscription messages, red lines | [12-变现与增长](references/12-变现与增长.md) | [12-monetization-and-growth](references/en/12-monetization-and-growth.md) |
| 13 | Pitfalls: symptom → cause → fix across 17 categories | [13-踩坑清单](references/13-踩坑清单.md) | [13-pitfalls](references/en/13-pitfalls.md) |
| 14 | Security: client secrets, auth, IDOR, replay protection, rate limiting, injection, business rules, idempotency, incident response | [14-安全](references/14-安全.md) | [14-security](references/en/14-security.md) |
| 15 | Debugging & testing: DevTools, real-device debugging, logs, packet capture, miniprogram-automator E2E, Jest units, CI/CD | [15-调试与测试](references/15-调试与测试.md) | [15-debugging-and-testing](references/en/15-debugging-and-testing.md) |
| 16 | Design & interaction: tokens, layout, navigation, page templates, states, motion, dark mode, accessibility | [16-设计与交互](references/16-设计与交互.md) | [16-design-and-interaction](references/en/16-design-and-interaction.md) |

### Quality and verification

Run the offline validator at any time (Node.js ≥ 18, no npm install needed):

```bash
node scripts/validate.mjs
```

It checks, among other things:

- `SKILL.md` front matter (`name`, `description`), skill name consistency, and relative resource links.
- Every JSON file parses; every JavaScript file passes `node --check`.
- Every Chinese chapter has an English counterpart with matching headings, table rows, and code fences.
- No hard-coded secrets, private keys, or real credentials in tracked files.
- Version consistency (`package.json`, `CHANGELOG.md`, README badges).
- The skill can be copied out as a self-contained directory.

GitHub Actions runs the same validator on every push and pull request (see `.github/workflows/validate.yml`).

### Compatibility and requirements

| Item | Requirement |
|---|---|
| Agent runtime | DeepSeek Harness or any runtime that supports `SKILL.md` with YAML front matter |
| Running the templates | WeChat DevTools (stable channel) and a registered Mini Program AppID (`touristappid` works for local preview) |
| Cloud template | A Cloud Development environment ID + uploaded `login` cloud function |
| Running the validator | Node.js 18 or newer; PowerShell 7 for `new-project.ps1` / `install.ps1` |
| Backend | None for `minimal` (mock data); your own API or Cloud Development for production |

### Important notes

- **Rules change.** WeChat platform rules (fees, filing, review, APIs) are updated frequently. The facts in this repository were checked against official documentation in December 2026; always re-verify on the official docs linked inside each chapter before shipping. See *Official documentation index* in `SKILL.md`.
- **Not affiliated with Tencent.** "WeChat", "Weixin", "微信" and related marks belong to Tencent. This is an independent community knowledge resource.
- **No legal advice.** Compliance chapters are engineering checklists, not legal opinions.
- **Examples are placeholders.** All domains (`example.com`), AppIDs (`wx1234567890abcdef`, `touristappid`), template IDs, ad unit IDs, keys and tokens are placeholders. Never commit real secrets.

### Contributing, security, license

- Contributions are welcome — read [CONTRIBUTING.md](CONTRIBUTING.md) first. Please keep Chinese and English in sync.
- Report a vulnerability privately as described in [SECURITY.md](SECURITY.md). Do not open a public issue for secrets or bypass techniques.
- Released under the [MIT License](LICENSE) ([中文参考译文 / Chinese reference translation](docs/LICENSE.zh-CN.md)).

---

## 🇨🇳 简体中文

### 这是什么

`wechat-miniprogram` 是一个可复用的 **Agent Skill（智能体技能）**，适用于 DeepSeek Harness（DSH）以及任何识别 `SKILL.md` + YAML front matter 的运行时。它是「知识 + 脚手架」型技能，而不是可执行插件：加载后，智能体获得一套从想法到上线的完整操作手册，以及可直接复制的模板与代码片段，用来创建、开发、调试和发布**微信小程序**。

**技能简介（来自 `SKILL.md`）：** 创建、开发、调试、上线微信小程序时使用。覆盖从账号注册与备案、工程搭建、WXML/WXSS/JS 语法、内置组件与 API、云开发、微信支付、登录与手机号、性能优化、隐私合规与审核驳回、流量主变现、踩坑与自动化测试的完整链路，内含可直接复用的脚手架与代码片段。

### 亮点

- **17 篇深度参考文档**，覆盖全生命周期——从「这个需求该不该做成小程序」到上线后的故障处置。
- **10 个可直接复制的代码片段**：请求封装、静默登录、隐私弹窗、分页列表、Canvas 海报、微信支付、订阅消息、分包、骨架屏、头像昵称填写。
- **2 个可运行模板**：`minimal`（内置 mock 数据、离线可编译；三态列表、个人中心、请求与登录基础设施）与 `cloudbase`（云函数 + 数据库 + `openid`）。
- **1 个脚手架脚本**：复制模板并替换 AppID / 项目名。
- **中英双语**：每一篇文档都有简体中文与英文两个版本，结构一一对应（见[语言对照](docs/TRANSLATION.md)）。
- **事实已核对**：手机号组件计费（0.03 元/次、1000 次体验额度、免费类目）、隐私授权同步机制、备案时间点，均已对照微信官方文档确认。
- **可自检**：JSON 合法性、JS 语法、文档链接、中英结构对齐、密钥扫描、可安装技能包检查——离线可跑，CI 自动跑。
- **模板零运行时依赖**：纯原生小程序；云开发模板仅额外需要 wx-server-sdk。

### 仓库结构

```text
wechat-miniprogram-skill/
├── SKILL.md                  # 中文技能入口（DSH 默认加载）
├── SKILL.en.md               # 英文技能入口
├── README.md                 # 双语总览（本文件）
├── LICENSE                   # MIT 许可证
├── CHANGELOG.md              # 双语变更日志
├── CONTRIBUTING.md           # 双语贡献指南
├── SECURITY.md               # 双语安全策略
├── CODE_OF_CONDUCT.md        # 双语行为准则
├── SUPPORT.md                # 双语支持说明
├── references/               # 17 篇中文专题
│   ├── README.md             # 双语章节目录
│   ├── 00-从零到上线.md … 16-设计与交互.md
│   └── en/                   # 17 篇英文专题（结构镜像）
├── assets/
│   ├── snippets/             # 10 个中文代码片段
│   │   └── en/               # Markdown 片段的英文版
│   └── templates/
│       ├── minimal/          # 可直接运行的原生模板
│       └── cloudbase/        # 可直接运行的云开发模板
├── scripts/
│   ├── new-project.ps1       # 模板 → 项目脚手架
│   ├── validate.mjs          # 离线仓库校验器
│   ├── install.ps1           # Windows 安装脚本
│   └── install.sh            # macOS / Linux 安装脚本
├── docs/
│   ├── ARCHITECTURE.md       # 双语架构说明
│   ├── TRANSLATION.md        # 双语语言与翻译对照
│   └── LICENSE.zh-CN.md      # MIT 许可证中文参考译文
└── .github/                  # Issue 模板、PR 模板、CI 工作流
```

### 安装

**DeepSeek Harness（推荐）**：直接把仓库克隆到技能目录，文件夹名与技能名一致：

```powershell
# Windows PowerShell
git clone https://github.com/qiqi0126/wechat-miniprogram-skill.git "$env:USERPROFILE\.dsh\skills\wechat-miniprogram"
```

```bash
# macOS / Linux
git clone https://github.com/qiqi0126/wechat-miniprogram-skill.git ~/.dsh/skills/wechat-miniprogram
```

也可以运行安装脚本，把当前检出复制到默认技能目录（默认拒绝覆盖已有目录，需加 `-Force` / `--force`）：

```powershell
pwsh -File scripts/install.ps1            # 可选：-Force
```

```bash
bash scripts/install.sh                   # 可选：--force
```

打开一个新的 DSH 会话，可用技能列表中会出现 `wechat-miniprogram`。要确认加载成功，直接让智能体使用该技能即可。

**其他智能体 / 运行时**：让智能体读取 `SKILL.md`（中文）或 `SKILL.en.md`（英文），或按目标运行时的技能格式转换。内容全部是 Markdown + 代码，没有二进制依赖。

**不用智能体也能用模板**：把 `assets/templates/minimal` 复制到一个目录，用微信开发者工具导入并编译即可。`assets/templates/cloudbase` 还需要开通云开发环境（步骤见其 README）。

### 怎么用

| 任务 | 中文提问示例 | English example |
|---|---|---|
| 从零创建 | 用 wechat-miniprogram 技能帮我做一个点单小程序，从注册到上线一步步来 | Use the wechat-miniprogram skill to build a food-ordering Mini Program, step by step |
| 起项目骨架 | 用 minimal 模板起个项目，接上我的登录接口 | Scaffold a project from the minimal template and wire it to my login API |
| 排查问题 | 这个小程序真机白屏，帮我看下可能的原因 | My Mini Program is blank on a real device — help me find the cause |
| 提审前自检 | 帮我按审核驳回清单自检这个版本 | Run the review-rejection checklist against my build |
| 性能优化 | 我的小程序启动要 4 秒，怎么优化到 2 秒内 | Startup takes 4 s — how do I get it under 2 s? |
| 接支付 | 帮我接微信支付 v3，含回调验签和幂等 | Integrate WeChat Pay APIv3 with callback verification and idempotency |
| 界面设计 | 用设计 token 和状态组件把首页重做一遍 | Redesign the home page with your design tokens and state components |

### 内容地图

每篇都有中文原文与英文译文，点任意一列即可。

| # | 主题 | 中文 | English |
|---|---|---|---|
| 00 | 从零到上线：8 阶段排期、产物、验收、上线清单 | [00-从零到上线](references/00-从零到上线.md) | [00-getting-started](references/en/00-getting-started.md) |
| 01 | 工程结构、`app.json` 字段、分包、npm、多环境配置 | [01-工程与配置](references/01-工程与配置.md) | [01-project-and-config](references/en/01-project-and-config.md) |
| 02 | WXML / WXSS / WXS / JS、生命周期、`setData`、路由、事件、常用模式 | [02-语法速查](references/02-语法速查.md) | [02-syntax-reference](references/en/02-syntax-reference.md) |
| 03 | 内置组件、高频组件精讲、自定义组件、behaviors、组件库、Skyline | [03-组件速查](references/03-组件速查.md) | [03-components-reference](references/en/03-components-reference.md) |
| 04 | API 分类、调用约定、授权 scope、重点 API、频率限制、踩坑 | [04-API速查](references/04-API速查.md) | [04-api-reference](references/en/04-api-reference.md) |
| 05 | `wx.login` → `code2session`、token 设计、手机号、头像昵称、账号注销、unionid | [05-登录与用户体系](references/05-登录与用户体系.md) | [05-login-and-user-system](references/en/05-login-and-user-system.md) |
| 06 | 域名白名单、HTTPS、生产级请求封装、services 层、上传下载、WebSocket、接口约定 | [06-网络与后端](references/06-网络与后端.md) | [06-network-and-backend](references/en/06-network-and-backend.md) |
| 07 | 云开发：云函数、数据库与权限、存储、云调用、云托管、计费 | [07-云开发](references/07-云开发.md) | [07-cloud-development](references/en/07-cloud-development.md) |
| 08 | 微信支付 APIv3：前置条件、签名、JSAPI 下单、调起支付、回调验签解密、退款、错误码 | [08-微信支付](references/08-微信支付.md) | [08-wechat-pay](references/en/08-wechat-pay.md) |
| 09 | 备案、隐私指引与授权、类目与资质、驳回清单、内容安全、红线、申诉 | [09-合规与审核](references/09-合规与审核.md) | [09-compliance-and-review](references/en/09-compliance-and-review.md) |
| 10 | 性能：启动、渲染、`setData`、内存、网络、体验评分、工具、优先级 | [10-性能优化](references/10-性能优化.md) | [10-performance](references/en/10-performance.md) |
| 11 | 发布与运维：版本、上传、miniprogram-ci、提审、灰度、回滚、监控、埋点、交接 | [11-发布与运维](references/11-发布与运维.md) | [11-release-and-operations](references/en/11-release-and-operations.md) |
| 12 | 变现与增长：流量主广告、电商、虚拟支付、分享、小程序码、订阅消息、增长红线 | [12-变现与增长](references/12-变现与增长.md) | [12-monetization-and-growth](references/en/12-monetization-and-growth.md) |
| 13 | 踩坑清单：17 类「症状 → 原因 → 修复」 | [13-踩坑清单](references/13-踩坑清单.md) | [13-pitfalls](references/en/13-pitfalls.md) |
| 14 | 安全：客户端密钥、鉴权、越权、防重放、限流、注入、业务安全、幂等、应急响应 | [14-安全](references/14-安全.md) | [14-security](references/en/14-security.md) |
| 15 | 调试与测试：开发者工具、真机调试、日志、抓包、miniprogram-automator、Jest、CI/CD | [15-调试与测试](references/15-调试与测试.md) | [15-debugging-and-testing](references/en/15-debugging-and-testing.md) |
| 16 | 设计与交互：设计 token、布局、导航、页面模板、状态、动效、暗黑模式、无障碍 | [16-设计与交互](references/16-设计与交互.md) | [16-design-and-interaction](references/en/16-design-and-interaction.md) |

### 质量与验证

随时可以运行离线校验器（Node.js ≥ 18，无需 npm install）：

```bash
node scripts/validate.mjs
```

它会检查：

- `SKILL.md` 的 front matter（`name`、`description`）、技能名一致性、相对资源链接。
- 所有 JSON 可解析；所有 JavaScript 通过 `node --check`。
- 每篇中文专题都有结构一致的英文对应文档（标题、表格行、代码围栏数量一致）。
- 受版本控制的文件里没有硬编码密钥、私钥或真实凭据。
- 版本一致性（`package.json`、`CHANGELOG.md`、README 徽章）。
- 技能可被完整复制为自包含目录。

GitHub Actions 在每次 push 与 pull request 时运行同一套校验（见 `.github/workflows/validate.yml`）。

### 兼容性与依赖

| 项目 | 要求 |
|---|---|
| 智能体运行时 | DeepSeek Harness，或任何支持带 YAML front matter 的 `SKILL.md` 的运行时 |
| 运行模板 | 微信开发者工具（稳定版）与已注册的小程序 AppID（本地预览可用 `touristappid`） |
| 云开发模板 | 云开发环境 ID，并已上传 `login` 云函数 |
| 运行校验器 | Node.js 18 及以上；`new-project.ps1` / `install.ps1` 需要 PowerShell 7 |
| 后端 | `minimal` 不需要（mock 数据）；生产环境用你自己的接口或云开发 |

### 重要说明

- **规则会变。** 微信平台的计费、备案、审核、API 规则经常更新。本仓库内容于 2026 年 12 月对照官方文档核对；上线前请始终以各章给出的官方文档链接为准。官方索引见 `SKILL.md` 的「官方文档索引」。
- **非腾讯官方。** 「微信」「Weixin」「WeChat」等商标归腾讯所有，本仓库是独立的社区知识资源。
- **不构成法律意见。** 合规章节是工程检查清单，不是法律意见书。
- **示例均为占位。** 所有域名（`example.com`）、AppID（`wx1234567890abcdef`、`touristappid`）、模板 ID、广告位 ID、密钥、令牌均为占位符。切勿提交真实密钥。

### 贡献、安全、许可证

- 欢迎贡献——请先读 [CONTRIBUTING.md](CONTRIBUTING.md)，并保持中英文同步。
- 安全漏洞请按 [SECURITY.md](SECURITY.md) 私下报告，不要为密钥或绕过技巧开公开 issue。
- 项目基于 [MIT 许可证](LICENSE) 发布（[中文参考译文](docs/LICENSE.zh-CN.md)）。
