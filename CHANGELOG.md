# Changelog · 变更日志

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project adheres to [Semantic Versioning](https://semver.org/).

本项目的重要变更均记录于此。格式参考 [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)，版本号遵循[语义化版本](https://semver.org/)（中文版见下）。

---

## [1.0.0] — 2026-12-24

### Added / 新增

- Initial public release of the `wechat-miniprogram` Agent Skill. / 首次公开发布 `wechat-miniprogram` 智能体技能。
- 17 Chinese reference chapters covering the full lifecycle (getting started, project & config, syntax, components, APIs, login, network, Cloud Development, WeChat Pay, compliance & review, performance, release & operations, monetization & growth, pitfalls, security, debugging & testing, design & interaction). / 17 篇中文专题，覆盖从零到上线全流程。
- Complete English translations of all 17 chapters under `references/en/`. / 全部 17 篇的完整英文译本，位于 `references/en/`。
- English skill entry `SKILL.en.md`, mirroring `SKILL.md`. / 英文技能入口 `SKILL.en.md`，与 `SKILL.md` 对应。
- Chinese + English snippet editions: request wrapper, login, privacy popup, pagination, poster, pay, subscribe, subpackage, skeleton, avatar & nickname. / 中英双语代码片段。
- Two runnable templates: `assets/templates/minimal` and `assets/templates/cloudbase`. / 两个可运行模板。
- `scripts/new-project.ps1` scaffolder, `scripts/validate.mjs` offline validator, `scripts/install.ps1` and `scripts/install.sh` installers. / 脚手架、离线校验器与安装脚本。
- Bilingual repository documents: README, CONTRIBUTING, SECURITY, CODE_OF_CONDUCT, SUPPORT, docs/ARCHITECTURE, docs/TRANSLATION. / 双语仓库文档。
- GitHub CI workflow (`.github/workflows/validate.yml`), issue templates, PR template. / GitHub CI 工作流、Issue 与 PR 模板。

### Verified / 已核对

- Phone-number quick verification component: charged per successful call (0.03 CNY), 1,000 trial quota shared across develop/trial/release, free tiers for specified categories — checked against the official documentation. / 手机号快速验证组件：每次成功调用 0.03 元，1000 次体验额度三版本共用，特定主体与类目免费。
- Privacy authorization: API-level control via the Privacy Protection Guidelines, `getPrivacySetting`, `agreePrivacyAuthorization`, and the combined `getPhoneNumber|agreePrivacyAuthorization` button (base library 2.32.3+). / 隐私授权：接口级管控与官方授权按钮。
- Mini Program filing (备案): mandatory before publishing for new Mini Programs since 2023-09-01; legacy Mini Programs had to complete it by 2024-03-31. / 备案时间点。

### Fixed during pre-release / 发布前修正

- `pages/mine/mine.js` in the minimal template: set nickname through a whole-object `setData` so it also works when `user` is `null`. / 修复昵称为空时 `setData` 路径写入问题。
- README and skill links rewritten to point to existing bilingual targets. / 修正 README 与技能内的双语文档链接。

### Known limitations / 已知限制

- WeChat platform rules, fees, and APIs change over time. Always verify against the official documentation before shipping. / 微信平台规则、计费与 API 会变化，上线前请以官方文档为准。
- Templates use placeholder domains and IDs (`example.com`, `touristappid`, etc.) and are not connected to a production backend. / 模板使用占位域名与 ID，未连接生产后端。

[1.0.0]: https://github.com/qiqi0126/wechat-miniprogram-skill/releases/tag/v1.0.0
