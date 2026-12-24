# Contributing · 参与贡献

Thank you for improving **WeChat Mini Program Skill**! 感谢你为「微信小程序创造与制造」技能做出改进！

This guide is bilingual. You may write in either English or 简体中文. / 本指南为中英双语，你可以使用中文或英文交流。

---

## English

### Ways to contribute

- Report a wrong or outdated API, fee, rule, or link (rules change often — official documentation citations are welcome).
- Fix a typo or improve clarity in either language.
- Add a new snippet, template, or chapter — or translate an existing chapter.
- Improve the validator, CI, or tooling.

### Ground rules

1. **Keep both languages in sync.** Every Markdown document under `references/` needs a matching English file in `references/en/`; `SKILL.md` pairs with `SKILL.en.md`. If you change only one language, say so in the PR description.
2. **Keep structure identical.** Chinese and English counterparts must have the same heading order, table row count, and code fence count. `node scripts/validate.mjs` enforces this.
3. **Facts beat memory.** For anything version-, fee-, or policy-related, link the official source (`developers.weixin.qq.com`, `pay.weixin.qq.com`) and record the date you checked it.
4. **Never commit secrets or real credentials.** Use placeholders: `example.com`, `wx1234567890abcdef`, `touristappid`, `your-env-id`. CI runs a secret scan.
5. **Code samples must be valid.** JSON must parse; JS must pass `node --check`; WXML/WXSS should remain syntactically consistent with the surrounding template.
6. **Do not remove warnings or compliance notes** to "clean up" a document. They exist for safety.
7. Be kind and assume good faith — see [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

### Workflow

```bash
git clone https://github.com/qiqi0126/wechat-miniprogram-skill.git
cd wechat-miniprogram-skill
# create a branch
git switch -c feat/my-improvement

# make changes

node scripts/validate.mjs     # must pass
git add -A
git commit -m "docs: clarify privacy authorization flow"
git push origin feat/my-improvement
```

Then open a pull request and fill in the template.

### What CI checks

- `node scripts/validate.mjs` (JSON, JS syntax, skill front matter, links, bilingual parity, secret patterns, version consistency, packageability).
- The workflow file lives at `.github/workflows/validate.yml`.

### Style

- Markdown: ATX headings (`##`), fenced code blocks with a language tag, tables with header separators.
- Use "Mini Program" (capitalized) for 小程序 in English prose; keep API names such as `wx.request` unchanged.
- File names: Chinese originals use descriptive Chinese names; English copies use ASCII kebab-case names under `references/en/` (mapping in [docs/TRANSLATION.md](docs/TRANSLATION.md)).
- Do not add trailing whitespace; end files with a newline.

### Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`.

---

## 简体中文

### 可以贡献什么

- 指出过时或错误的 API、费用、规则、链接（规则经常变，欢迎附官方文档出处）。
- 修正错别字、改进表述。
- 新增代码片段、模板、章节，或翻译现有章节。
- 改进校验器、CI 或工具脚本。

### 硬性约定

1. **中英文同步。** `references/` 下每篇 Markdown 都要在 `references/en/` 有对应的英文文件；`SKILL.md` 与 `SKILL.en.md` 成对。只改了一种语言时，请在 PR 描述里注明。
2. **结构一致。** 中英文对应文档的标题顺序、表格行数、代码围栏数必须一致，`node scripts/validate.mjs` 会强制检查。
3. **事实优先。** 涉及版本、费用、政策的内容，请链接官方来源（`developers.weixin.qq.com`、`pay.weixin.qq.com`）并写明核对日期。
4. **严禁提交真实密钥或凭据。** 一律使用占位符：`example.com`、`wx1234567890abcdef`、`touristappid`、`your-env-id`。CI 会运行密钥扫描。
5. **示例代码必须有效。** JSON 能解析，JS 通过 `node --check`，WXML/WXSS 与模板其余部分保持一致。
6. **不要为了「精简」删掉安全警告或合规提示。**
7. 友善交流，见 [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)。

### 工作流

```bash
git clone https://github.com/qiqi0126/wechat-miniprogram-skill.git
cd wechat-miniprogram-skill
git switch -c feat/my-improvement

# 修改后
node scripts/validate.mjs     # 必须通过
git add -A
git commit -m "docs: 澄清隐私授权流程"
git push origin feat/my-improvement
```

然后提交 Pull Request 并填写模板。

### 风格

- Markdown：ATX 标题（`##`）、带语言标记的代码围栏、带分隔行的表格。
- 英文正文中的「小程序」写作 Mini Program；API 名（如 `wx.request`）保持不变。
- 文件名：中文原文用描述性中文名；英文副本放在 `references/en/` 下，使用 ASCII kebab-case（对照表见 [docs/TRANSLATION.md](docs/TRANSLATION.md)）。
- 行尾不留空格，文件末尾保留换行。

### 提交信息

遵循 [Conventional Commits](https://www.conventionalcommits.org/)：`feat:`、`fix:`、`docs:`、`refactor:`、`test:`、`chore:`。
