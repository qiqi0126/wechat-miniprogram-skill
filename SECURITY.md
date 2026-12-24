# Security Policy · 安全策略

## English

### Scope

This repository contains **documentation, templates and scripts**, not a hosted service. We treat the following as security issues:

- A real secret, token, private key, production domain, or credential mistakenly committed to the repository.
- A security flaw in the validator, installer, scaffolder or GitHub Actions workflow (for example command injection or path traversal).
- Guidance in the skill that would, if followed, cause a user to leak credentials or ship an insecure implementation (for example recommending `session_key` be sent to the client).

The placeholders used throughout the docs (`wx1234567890abcdef`, `example.com`, `your-env-id`, `APIv3 key` text, etc.) are **not** vulnerabilities.

### Reporting

- **Do not open a public issue** for secrets or exploitable problems.
- Use GitHub's private vulnerability reporting: open the repository's **Security** tab → **Report a vulnerability**.
- If that is unavailable, contact the repository owner through their GitHub profile and ask for a private channel first.
- Include: what you found, where (file path / line or URL), how it could be abused, and a suggested fix. Do not include a working exploit payload beyond what is needed to reproduce.
- You can expect an acknowledgment within a few days. We will coordinate disclosure.

### If a real secret is found

1. The owner rotates/revokes the secret immediately (deleting a commit is not enough).
2. The repository is cleaned and, if necessary, the history rewritten.
3. A GitHub advisory is published if user impact is likely.

### Supported versions

Only the latest released version (currently `1.0.x`) receives security fixes.

---

## 简体中文

### 范围

本仓库是**文档、模板与脚本**，不是托管服务。以下情况视为安全问题：

- 真实密钥、令牌、私钥、生产域名或凭据被误提交到仓库。
- 校验器、安装脚本、脚手架或 GitHub Actions 工作流存在安全缺陷（如命令注入、路径穿越）。
- 技能中的指引会导致使用者泄漏凭据或交付不安全的实现（例如建议把 `session_key` 下发到前端）。

文档中出现的占位符（`wx1234567890abcdef`、`example.com`、`your-env-id`、文字形式的 APIv3 key 等）**不属于**漏洞。

### 如何报告

- **不要为密钥或可利用问题开公开 Issue。**
- 使用 GitHub 的私密漏洞报告：打开仓库的 **Security** 标签 → **Report a vulnerability**。
- 如不可用，请通过仓库所有者的 GitHub 主页先请求私密渠道。
- 请说明：发现了什么、位置（文件路径/行号或 URL）、可能如何被利用、建议的修复方式。不要附带超出复现所需的攻击载荷。
- 通常会在几天内确认收到，并协调披露时间。

### 发现真实密钥时

1. 所有者**立即轮换/吊销**该密钥（删除提交并不足以让密钥失效）。
2. 清理仓库，必要时改写历史。
3. 若可能影响用户，发布 GitHub 安全公告。

### 支持的版本

仅最新发布版本（当前为 `1.0.x`）会获得安全修复。
