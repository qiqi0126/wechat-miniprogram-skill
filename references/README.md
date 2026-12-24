# References · 参考专题目录

17 chapters, each with a Chinese original and an English translation of identical structure.
17 篇专题，每篇都有结构一致的中文原文与英文译文。

> The skill entry is [`../SKILL.md`](../SKILL.md) (中文) / [`../SKILL.en.md`](../SKILL.en.md) (English). Start there for the routing table and the three workflows.
> 技能入口是 [`../SKILL.md`](../SKILL.md)（中文）/ [`../SKILL.en.md`](../SKILL.en.md)（英文）；先读入口的任务定位表与三套工作流。

## Reading paths · 阅读路径

| If you are… / 如果你是… | Read in order / 按顺序读 |
|---|---|
| Starting a new project / 从零新建 | 00 → 01 → 02 → 05 → 06 or 07 → 09 → 10 → 11 |
| Taking over an existing project / 接手现有项目 | SKILL.md 工作流 B（体检清单）→ 01 → 13 → 14 |
| Fighting a bug / 排错 | 13 → 02 → 04 → 06 |
| Preparing for review / 准备提审 | 09 → 11 → 16 |
| Going to production with payment / 要接支付上线 | 05 → 08 → 09 → 11 → 14 |
| Optimizing / 做性能优化 | 10 → 02 → 04 |

## Chapters · 章节目录

| # | 中文 | English | Summary / 摘要 |
|---|---|---|---|
| 00 | [从零到上线](00-从零到上线.md) | [Getting started](en/00-getting-started.md) | 8-stage schedule, deliverables, acceptance, launch checklist / 8 阶段排期、产物、验收与上线清单 |
| 01 | [工程与配置](01-工程与配置.md) | [Project & configuration](en/01-project-and-config.md) | Directory layout, `app.json`, subpackages, npm, multi-env / 目录结构、全局配置、分包、npm、多环境 |
| 02 | [语法速查](02-语法速查.md) | [Syntax reference](en/02-syntax-reference.md) | WXML/WXSS/WXS/JS, lifecycle, `setData`, routing, events / 视图层与逻辑层语法、生命周期、路由、事件 |
| 03 | [组件速查](03-组件速查.md) | [Components reference](en/03-components-reference.md) | Built-in components, custom components, behaviors, Skyline / 内置组件、自定义组件、behaviors |
| 04 | [API速查](04-API速查.md) | [API reference](en/04-api-reference.md) | API families, scopes, key APIs, limits, pitfalls / API 分类、授权、重点接口、频率限制 |
| 05 | [登录与用户体系](05-登录与用户体系.md) | [Login & user system](en/05-login-and-user-system.md) | `code2session`, token design, phone number, avatar/nickname / 登录态、token、手机号、头像昵称 |
| 06 | [网络与后端](06-网络与后端.md) | [Network & backend](en/06-network-and-backend.md) | Domain allowlists, HTTPS, request wrapper, WebSocket / 域名、HTTPS、请求封装、WebSocket |
| 07 | [云开发](07-云开发.md) | [Cloud Development](en/07-cloud-development.md) | Cloud functions, database, permissions, Cloud Call, billing / 云函数、数据库、权限、云调用、计费 |
| 08 | [微信支付](08-微信支付.md) | [WeChat Pay](en/08-wechat-pay.md) | APIv3 signing, ordering, callbacks, refunds, error codes / APIv3 签名、下单、回调、退款、错误码 |
| 09 | [合规与审核](09-合规与审核.md) | [Compliance & review](en/09-compliance-and-review.md) | Filing, privacy, categories, rejection checklist, red lines / 备案、隐私、类目、驳回清单、红线 |
| 10 | [性能优化](10-性能优化.md) | [Performance](en/10-performance.md) | Startup, rendering, memory, network, Audits, priorities / 启动、渲染、内存、网络、体验评分 |
| 11 | [发布与运维](11-发布与运维.md) | [Release & operations](en/11-release-and-operations.md) | Upload, CI, review, staged rollout, monitoring, rollback / 上传、CI、提审、灰度、监控、回滚 |
| 12 | [变现与增长](12-变现与增长.md) | [Monetization & growth](en/12-monetization-and-growth.md) | Ads, commerce, virtual payment, sharing, subscription messages / 流量主、电商、虚拟支付、分享、订阅消息 |
| 13 | [踩坑清单](13-踩坑清单.md) | [Pitfalls](en/13-pitfalls.md) | Symptom → cause → fix across 17 categories / 17 类「症状→原因→修复」 |
| 14 | [安全](14-安全.md) | [Security](en/14-security.md) | Client secrets, auth, IDOR, idempotency, incident response / 密钥、鉴权、越权、幂等、应急响应 |
| 15 | [调试与测试](15-调试与测试.md) | [Debugging & testing](en/15-debugging-and-testing.md) | DevTools, real device, logs, automator, Jest, CI / 真机调试、日志、自动化测试、CI |
| 16 | [设计与交互](16-设计与交互.md) | [Design & interaction](en/16-design-and-interaction.md) | Design tokens, layout, navigation, states, accessibility / 设计 token、布局、导航、状态、无障碍 |

## Conventions · 约定

- Chinese originals keep their descriptive Chinese names; English translations live under `en/` with ASCII kebab-case names.
- A backticked reference such as `09-合规与审核.md` in a Chinese chapter means a sibling chapter; in `en/` it points to the English counterpart with the same number.
- Facts that may change (prices, versions, review policy) link to official WeChat documentation and were verified in December 2026. Re-check before shipping.
- 中文原文保留描述性中文文件名；英文译文位于 `en/` 下，使用 ASCII kebab-case 文件名。
- 每章内的「xxx.md」表示同目录下的另一章；在 `en/` 中对应同编号的英文文件。
- 可能变化的事实（价格、版本、审核政策）均附微信官方文档链接，并于 2026 年 12 月核对；上线前请复核。
