# References · English Chapter Index

17 chapters, each with an English translation and a Chinese original of identical structure.
17 篇专题，每篇都有结构一致的英文译文与中文原文。

> The skill entry is [`../../SKILL.en.md`](../../SKILL.en.md) (English) / [`../../SKILL.md`](../../SKILL.md) (中文). Start there for the task routing table and the three workflows.
> 技能入口是 [`../../SKILL.en.md`](../../SKILL.en.md)（英文）/ [`../../SKILL.md`](../../SKILL.md)（中文）；先读入口的任务定位表与三套工作流。

## Reading paths · 阅读路径

| If you are… / 如果你是… | Read in order / 按顺序读 |
|---|---|
| Starting a new project / 从零新建 | 00 → 01 → 02 → 05 → 06 or 07 → 09 → 10 → 11 |
| Taking over an existing project / 接手现有项目 | SKILL.en.md Workflow B (audit checklist) → 01 → 13 → 14 |
| Fighting a bug / 排错 | 13 → 02 → 04 → 06 |
| Preparing for review / 准备提审 | 09 → 11 → 16 |
| Going to production with payment / 要接支付上线 | 05 → 08 → 09 → 11 → 14 |
| Optimizing / 做性能优化 | 10 → 02 → 04 |

## Chapters · 章节目录

| # | English | 中文 | Summary / 摘要 |
|---|---|---|---|
| 00 | [Getting started](00-getting-started.md) | [从零到上线](../../references/00-从零到上线.md) | 8-stage schedule, deliverables, acceptance, launch checklist / 8 阶段排期、产物、验收与上线清单 |
| 01 | [Project & configuration](01-project-and-config.md) | [工程与配置](../../references/01-工程与配置.md) | Directory layout, `app.json`, subpackages, npm, multi-env / 目录结构、全局配置、分包、npm、多环境 |
| 02 | [Syntax reference](02-syntax-reference.md) | [语法速查](../../references/02-语法速查.md) | WXML/WXSS/WXS/JS, lifecycle, `setData`, routing, events / 视图层与逻辑层语法、生命周期、路由、事件 |
| 03 | [Components reference](03-components-reference.md) | [组件速查](../../references/03-组件速查.md) | Built-in components, custom components, behaviors, Skyline / 内置组件、自定义组件、behaviors |
| 04 | [API reference](04-api-reference.md) | [API速查](../../references/04-API速查.md) | API families, scopes, key APIs, limits, pitfalls / API 分类、授权、重点接口、频率限制 |
| 05 | [Login & user system](05-login-and-user-system.md) | [登录与用户体系](../../references/05-登录与用户体系.md) | `code2session`, token design, phone number, avatar/nickname / 登录态、token、手机号、头像昵称 |
| 06 | [Network & backend](06-network-and-backend.md) | [网络与后端](../../references/06-网络与后端.md) | Domain allowlists, HTTPS, request wrapper, WebSocket / 域名、HTTPS、请求封装、WebSocket |
| 07 | [Cloud Development](07-cloud-development.md) | [云开发](../../references/07-云开发.md) | Cloud functions, database, permissions, Cloud Call, billing / 云函数、数据库、权限、云调用、计费 |
| 08 | [WeChat Pay](08-wechat-pay.md) | [微信支付](../../references/08-微信支付.md) | APIv3 signing, ordering, callbacks, refunds, error codes / APIv3 签名、下单、回调、退款、错误码 |
| 09 | [Compliance & review](09-compliance-and-review.md) | [合规与审核](../../references/09-合规与审核.md) | Filing, privacy, categories, rejection checklist, red lines / 备案、隐私、类目、驳回清单、红线 |
| 10 | [Performance](10-performance.md) | [性能优化](../../references/10-性能优化.md) | Startup, rendering, memory, network, Audits, priorities / 启动、渲染、内存、网络、体验评分 |
| 11 | [Release & operations](11-release-and-operations.md) | [发布与运维](../../references/11-发布与运维.md) | Upload, CI, review, staged rollout, monitoring, rollback / 上传、CI、提审、灰度、监控、回滚 |
| 12 | [Monetization & growth](12-monetization-and-growth.md) | [变现与增长](../../references/12-变现与增长.md) | Ads, commerce, virtual payment, sharing, subscription messages / 流量主、电商、虚拟支付、分享、订阅消息 |
| 13 | [Pitfalls](13-pitfalls.md) | [踩坑清单](../../references/13-踩坑清单.md) | Symptom → cause → fix across 17 categories / 17 类「症状→原因→修复」 |
| 14 | [Security](14-security.md) | [安全](../../references/14-安全.md) | Client secrets, auth, IDOR, idempotency, incident response / 密钥、鉴权、越权、幂等、应急响应 |
| 15 | [Debugging & testing](15-debugging-and-testing.md) | [调试与测试](../../references/15-调试与测试.md) | DevTools, real device, logs, automator, Jest, CI / 真机调试、日志、自动化测试、CI |
| 16 | [Design & interaction](16-design-and-interaction.md) | [设计与交互](../../references/16-设计与交互.md) | Design tokens, layout, navigation, states, accessibility / 设计 token、布局、导航、状态、无障碍 |

## Conventions · 约定

- English translations live under `en/` with ASCII kebab-case names; Chinese originals keep their descriptive Chinese names.
- A backticked reference such as `09-compliance-and-review.md` in an English chapter means a sibling chapter; the Chinese original is in the parent `references/` folder.
- Facts that may change (prices, versions, review policy) link to official WeChat documentation and were verified in December 2026. Re-check before shipping.
- 英文译文位于 `en/` 下，使用 ASCII kebab-case 文件名；中文原文保留描述性中文文件名。
- 英文专题中的 `09-compliance-and-review.md` 指同目录另一章；对应的中文原文在上一级 `references/` 目录。
- 可能变化的事实（价格、版本、审核政策）均附微信官方文档链接，并于 2026 年 12 月核对；上线前请复核。
