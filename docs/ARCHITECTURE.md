# Architecture · 架构说明

> English below, 中文在后。 / English first, Simplified Chinese follows.

## English

### Design goals

1. **Progressive disclosure.** `SKILL.md` stays short enough to load on every task; detailed knowledge lives in `references/` and is loaded only when needed.
2. **Actionable, not encyclopedic.** Every chapter ends with checklists, code, or decision tables that an agent can execute.
3. **Three workflows at the core.** (A) build from zero, (B) audit an existing project, (C) debug and recover from failures.
4. **Copy-ready assets.** Templates run in WeChat DevTools without any build step; snippets are self-contained and reference only `utils/request.js`, `utils/auth.js` and `config/env.js`.
5. **Bilingual parity.** Chinese and English counterparts are structurally identical and validated in CI.

### Layers

```text
┌──────────────────────────────────────────────────────────┐
│  SKILL.md / SKILL.en.md                                  │  ← entry: rules, routing table, workflows
├──────────────────────────────────────────────────────────┤
│  references/ (zh)  ⇄  references/en/ (en)                │  ← 17 deep-dive chapters
├──────────────────────────────────────────────────────────┤
│  assets/snippets/  ⇄  assets/snippets/en/                │  ← isolated code recipes
├──────────────────────────────────────────────────────────┤
│  assets/templates/minimal/ · cloudbase/                  │  ← runnable projects
├──────────────────────────────────────────────────────────┤
│  scripts/  (scaffolder, validator, installers)           │  ← tooling
├──────────────────────────────────────────────────────────┤
│  docs/ · README · CONTRIBUTING · SECURITY · CI           │  ← repository hygiene & automation
└──────────────────────────────────────────────────────────┘
```

### Why a skill and not a plugin?

A DSH skill is a folder of instructions with a `SKILL.md` entry point. The runtime injects the skill into the agent's context when the description matches the task. This skill therefore deliberately has **no executable code on the DSH side**: it improves the agent by giving it accurate domain knowledge, proven patterns, and ready-made artifacts. Templates and scripts are plain files the agent can copy and adapt.

### Reference chapter contract

- Each chapter is self-contained; cross-references are inline code paths (for example `05-登录与用户体系.md`) rather than hard HTML links.
- Facts that can change (versions, fees, review rules) must cite the official documentation URL.
- Code samples are illustrative and minimal; complete code lives in `assets/`.

### Template contract

| Template | Needs backend? | Needs Cloud env? | What's verified |
|---|---|---|---|
| `minimal` | No (mock data) | No | Compiles in WeChat DevTools; all JSON valid; JS syntax valid |
| `cloudbase` | Cloud Development | Yes — environment ID and uploaded `login` function | JSON valid; JS syntax valid; `cloud.getWXContext()` used for identity |

### Validation pipeline

`scripts/validate.mjs` runs offline and is enforced by `.github/workflows/validate.yml`:

1. Skill front matter and name consistency.
2. JSON parse for every `.json`.
3. `node --check` for every `.js` / `.mjs`.
4. Bilingual parity: heading, table-row, and code-fence counts.
5. Relative link existence (Markdown links and backticked repo paths).
6. Secret heuristics (private keys, provider tokens, real-looking credentials).
7. Version consistency across `package.json`, `CHANGELOG.md`, README badge.
8. Template self-containment: every `usingComponents` path exists; every page listed in `app.json` has a `.js/.wxml/.wxss/.json` set; no missing local assets.

---

## 简体中文

### 设计目标

1. **渐进式披露。** `SKILL.md` 保持可随时加载的体量；细节知识放在 `references/`，按需读取。
2. **可执行，而不是百科。** 每章结尾都有清单、代码或决策表，智能体可以照着做。
3. **三套工作流为核心。** (A) 从零创建，(B) 接手体检，(C) 排错与恢复。
4. **开箱即用的资产。** 模板在微信开发者工具里无需构建即可编译；片段自包含，只依赖 `utils/request.js`、`utils/auth.js`、`config/env.js`。
5. **双语对齐。** 中英文对应文件结构一致，并由 CI 强制校验。

### 分层

```text
┌──────────────────────────────────────────────────────────┐
│  SKILL.md / SKILL.en.md                                  │  ← 入口：铁律、任务定位表、工作流
├──────────────────────────────────────────────────────────┤
│  references/（中文） ⇄ references/en/（英文）              │  ← 17 篇深度专题
├──────────────────────────────────────────────────────────┤
│  assets/snippets/ ⇄ assets/snippets/en/                  │  ← 独立代码配方
├──────────────────────────────────────────────────────────┤
│  assets/templates/minimal/ · cloudbase/                  │  ← 可运行项目模板
├──────────────────────────────────────────────────────────┤
│  scripts/（脚手架、校验器、安装脚本）                        │  ← 工具链
├──────────────────────────────────────────────────────────┤
│  docs/ · README · CONTRIBUTING · SECURITY · CI           │  ← 仓库规范与自动化
└──────────────────────────────────────────────────────────┘
```

### 为什么是技能而不是插件

DSH 技能就是一个带 `SKILL.md` 入口的指令文件夹。当描述与任务匹配时，运行时会把它注入智能体上下文。因此本技能在 DSH 侧**刻意不包含可执行代码**：它通过准确的领域知识、经过验证的模式和现成产物来提升智能体。模板与脚本只是供智能体复制和改造的普通文件。

### 参考文档约定

- 每章自包含；交叉引用使用行内代码路径（如 `05-登录与用户体系.md`），不使用脆弱的硬链接。
- 会变化的事实（版本、费用、审核规则）必须给出官方文档 URL。
- 代码示例简明示意；完整代码放在 `assets/`。

### 模板约定

| 模板 | 需要后端？ | 需要云开发环境？ | 已验证 |
|---|---|---|---|
| `minimal` | 不需要（mock 数据） | 不需要 | 可在微信开发者工具编译；JSON 与 JS 语法合法 |
| `cloudbase` | 云开发 | 需要——环境 ID 与已上传的 `login` 云函数 | JSON/JS 合法；用 `cloud.getWXContext()` 识别身份 |

### 校验流水线

`scripts/validate.mjs` 离线运行，并由 `.github/workflows/validate.yml` 强制执行：

1. 技能 front matter 与名称一致性。
2. 所有 `.json` 可解析。
3. 所有 `.js` / `.mjs` 通过 `node --check`。
4. 双语对齐：标题、表格行、代码围栏数量一致。
5. 相对链接存在性（Markdown 链接与反引号中的仓库路径）。
6. 密钥启发式扫描（私钥、云厂商令牌、疑似真实凭据）。
7. 版本一致性：`package.json`、`CHANGELOG.md`、README 徽章。
8. 模板自包含：`usingComponents` 路径存在；`app.json` 中每个页面的四件套齐全；无缺失的本地资源。
