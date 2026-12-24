# Translation Map · 语言与翻译对照

This repository is bilingual. This page records the conventions and the exact mapping between Chinese originals and English translations.

本仓库为中英双语。本页说明翻译约定，以及中文原文与英文译文的精确对应关系。

---

## Naming conventions · 命名约定

| Kind / 类型 | Chinese original / 中文原文 | English translation / 英文译文 |
|---|---|---|
| Skill entry / 技能入口 | `SKILL.md` | `SKILL.en.md` |
| Reference chapter / 参考专题 | `references/00-从零到上线.md` | `references/en/00-getting-started.md` |
| Snippet doc / 片段说明 | `assets/snippets/pay.md` | `assets/snippets/en/pay.md` |
| Snippet README / 片段目录 | `assets/snippets/README.md` | `assets/snippets/en/README.md` |
| Template README / 模板说明 | `assets/templates/<name>/README.md` | `assets/templates/<name>/README.en.md` |
| Repo docs / 仓库文档 | combined in one file (English first, 中文在后) | same file |

- Reference chapters use **ASCII kebab-case** names in `references/en/` for clean URLs and cross-platform paths.
- Assets that are pure code (`.js`, `.wxml`, `.wxss`, `.json`) are shared between languages. The JavaScript infrastructure carries bilingual comments where it matters; demo UI copy stays Chinese so the templates can be submitted as Chinese Mini Programs unchanged.
- Chinese original prose keeps its file names so existing links inside `SKILL.md` continue to work.

---

## Full mapping · 完整对照

### Skill entry · 技能入口

| 中文 | English |
|---|---|
| [SKILL.md](../SKILL.md) | [SKILL.en.md](../SKILL.en.md) |

### references

| # | 中文原文 | English translation | Topic / 主题 |
|---|---|---|---|
| 00 | [00-从零到上线.md](../references/00-从零到上线.md) | [00-getting-started.md](../references/en/00-getting-started.md) | Zero to launch / 从零到上线 |
| 01 | [01-工程与配置.md](../references/01-工程与配置.md) | [01-project-and-config.md](../references/en/01-project-and-config.md) | Project & configuration / 工程与配置 |
| 02 | [02-语法速查.md](../references/02-语法速查.md) | [02-syntax-reference.md](../references/en/02-syntax-reference.md) | Syntax reference / 语法速查 |
| 03 | [03-组件速查.md](../references/03-组件速查.md) | [03-components-reference.md](../references/en/03-components-reference.md) | Components / 组件 |
| 04 | [04-API速查.md](../references/04-API速查.md) | [04-api-reference.md](../references/en/04-api-reference.md) | API reference / API 速查 |
| 05 | [05-登录与用户体系.md](../references/05-登录与用户体系.md) | [05-login-and-user-system.md](../references/en/05-login-and-user-system.md) | Login & user system / 登录与用户体系 |
| 06 | [06-网络与后端.md](../references/06-网络与后端.md) | [06-network-and-backend.md](../references/en/06-network-and-backend.md) | Network & backend / 网络与后端 |
| 07 | [07-云开发.md](../references/07-云开发.md) | [07-cloud-development.md](../references/en/07-cloud-development.md) | Cloud Development / 云开发 |
| 08 | [08-微信支付.md](../references/08-微信支付.md) | [08-wechat-pay.md](../references/en/08-wechat-pay.md) | WeChat Pay / 微信支付 |
| 09 | [09-合规与审核.md](../references/09-合规与审核.md) | [09-compliance-and-review.md](../references/en/09-compliance-and-review.md) | Compliance & review / 合规与审核 |
| 10 | [10-性能优化.md](../references/10-性能优化.md) | [10-performance.md](../references/en/10-performance.md) | Performance / 性能优化 |
| 11 | [11-发布与运维.md](../references/11-发布与运维.md) | [11-release-and-operations.md](../references/en/11-release-and-operations.md) | Release & operations / 发布与运维 |
| 12 | [12-变现与增长.md](../references/12-变现与增长.md) | [12-monetization-and-growth.md](../references/en/12-monetization-and-growth.md) | Monetization & growth / 变现与增长 |
| 13 | [13-踩坑清单.md](../references/13-踩坑清单.md) | [13-pitfalls.md](../references/en/13-pitfalls.md) | Pitfalls / 踩坑清单 |
| 14 | [14-安全.md](../references/14-安全.md) | [14-security.md](../references/en/14-security.md) | Security / 安全 |
| 15 | [15-调试与测试.md](../references/15-调试与测试.md) | [15-debugging-and-testing.md](../references/en/15-debugging-and-testing.md) | Debugging & testing / 调试与测试 |
| 16 | [16-设计与交互.md](../references/16-设计与交互.md) | [16-design-and-interaction.md](../references/en/16-design-and-interaction.md) | Design & interaction / 设计与交互 |

### Snippets · 代码片段

| 中文 | English |
|---|---|
| [assets/snippets/README.md](../assets/snippets/README.md) | [assets/snippets/en/README.md](../assets/snippets/en/README.md) |
| [assets/snippets/privacy-popup.md](../assets/snippets/privacy-popup.md) | [assets/snippets/en/privacy-popup.md](../assets/snippets/en/privacy-popup.md) |
| [assets/snippets/pagination.md](../assets/snippets/pagination.md) | [assets/snippets/en/pagination.md](../assets/snippets/en/pagination.md) |
| [assets/snippets/poster.md](../assets/snippets/poster.md) | [assets/snippets/en/poster.md](../assets/snippets/en/poster.md) |
| [assets/snippets/pay.md](../assets/snippets/pay.md) | [assets/snippets/en/pay.md](../assets/snippets/en/pay.md) |
| [assets/snippets/subscribe.md](../assets/snippets/subscribe.md) | [assets/snippets/en/subscribe.md](../assets/snippets/en/subscribe.md) |
| [assets/snippets/subpackage.md](../assets/snippets/subpackage.md) | [assets/snippets/en/subpackage.md](../assets/snippets/en/subpackage.md) |
| [assets/snippets/skeleton.md](../assets/snippets/skeleton.md) | [assets/snippets/en/skeleton.md](../assets/snippets/en/skeleton.md) |
| [assets/snippets/avatar-nickname.md](../assets/snippets/avatar-nickname.md) | [assets/snippets/en/avatar-nickname.md](../assets/snippets/en/avatar-nickname.md) |
| [assets/snippets/request.js](../assets/snippets/request.js) | shared (bilingual comments) / 共用（双语注释） |
| [assets/snippets/login.js](../assets/snippets/login.js) | shared (bilingual comments) / 共用（双语注释） |

### Templates · 模板

| 中文 | English |
|---|---|
| [assets/templates/minimal/README.md](../assets/templates/minimal/README.md) | [assets/templates/minimal/README.en.md](../assets/templates/minimal/README.en.md) |
| [assets/templates/cloudbase/README.md](../assets/templates/cloudbase/README.md) | [assets/templates/cloudbase/README.en.md](../assets/templates/cloudbase/README.en.md) |

---

## Translation rules · 翻译规则

1. **Complete, not summarized.** Same headings, paragraphs, table rows and code fences as the source.
2. **Code is not translated.** API names, identifiers, paths, URLs, JSON keys, CLI commands, error codes and component tags stay as-is; only comments inside code become English. Demo Chinese strings stay Chinese.
3. **Backticked path tokens** in English prose are rewritten to the English counterparts (`references/en/...`).
4. **Official terminology.** Mini Program, base library, Cloud Development (CloudBase), WeChat Pay, Traffic Master, subscription messages, subpackage, filing (备案), review, component, API, lifecycle.
5. **Uncertain translations keep the original in parentheses** on first use (for example "Traffic Master (流量主)").
6. **The English text is the translation; the Chinese text is the source of truth** if they ever disagree. Please open an issue so we can fix both.

---

## Validation · 校验

Run `node scripts/validate.mjs` to verify bilingual parity:

- heading count, table row count and code fence count must match for every pair;
- English files must live under `references/en/` with the mapped names;
- links in `SKILL.en.md`, `assets/snippets/en/*` and `references/en/*` must resolve.

`docs/TRANSLATION.md` is itself bilingual; its tables intentionally list Chinese file names (they are links to the originals).
