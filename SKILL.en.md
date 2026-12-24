---
name: wechat-miniprogram
description: Use when creating, developing, debugging, or launching a WeChat Mini Program. Covers the full chain from account registration and filing, project setup, WXML/WXSS/JS syntax, built-in components and APIs, Cloud Development, WeChat Pay, login and phone numbers, performance optimization, privacy compliance and review rejections, Traffic Master monetization, pitfalls, and automated testing, with directly reusable scaffolding and code snippets.
---

# WeChat Mini Program Creation and Craft

> 中文版入口 Chinese version: [SKILL.md](SKILL.md) · 中文专题目录 [references](./references/README.md)

This Skill is an operations manual for "from idea to launch": it teaches how to write code, and also how to pass review, avoid pitfalls, and save time.
If you're unsure which document to read first, see the **Task Finder** below; if you're starting a new project, jump straight to **Workflow A**.

---

## 1. Ten Iron Rules (Break Any One and Something Will Go Wrong)

1. **Secrets never go into the client.** AppSecret, merchant APIv3 keys, and certificate private keys may exist only on the server/in cloud functions. The client only gets the AppID.
2. **Login sessions can only be established server-side.** The code obtained from `wx.login` must be sent to the backend to exchange for `openid`/`session_key`; do not assemble an identity on the frontend, and do not send `session_key` down to the frontend.
3. **Every `wx.request` domain must first be configured under "Development Management → Development Settings → Server Domains"**, and must be HTTPS (no port, no IP, no localhost). Forget to configure it = everything is red on a real device.
4. **Before calling privacy APIs, you must first synchronize privacy authorization.** Only what the Mini Program User Privacy Protection Guidelines declares in the admin console can be called; undeclared APIs will be disabled outright (not an error—silently unavailable). See `references/en/09-compliance-and-review.md` for details.
5. **`setData` should pass only the minimal changed data.** A single `setData` payload > 256KB throws an error, and frequent calls drop frames. For lists, use `this.setData({ ['list[' + i + '].x']: v })`.
6. **Main package ≤ 2MB, total package ≤ 30MB (including subpackages).** If you exceed that, split into subpackages or move to a CDN; don't just delete features.
7. **Avatars and nicknames use the "avatar and nickname filling capability"** (`<button open-type="chooseAvatar">` + `<input type="nickname">`); `wx.getUserInfo` / `wx.getUserProfile` can no longer be used to obtain real avatars and nicknames.
8. **The phone number component costs money.** `<button open-type="getPhoneNumber">` has been billed at CNY 0.03 per call since 2023-08-28, with a 1,000-call trial quota per account (shared across development/trial/production versions). Confirm your balance before launch, or production users will tap and nothing will happen.
9. **A Mini Program must be filed before it can be listed.** Filing is submitted on the WeChat Public Platform and goes through the MIIT system; it usually takes 1–20 business days.
10. **Before review, run through the rejection checklist in `references/en/09-compliance-and-review.md`.** 90% of rejections fall into these categories: "category mismatch / test data present / unfinished features / inducing sharing / missing privacy policy".

---

## 2. Task Finder (Find the Right Document in 30 Seconds)

| What you want to do | Read this |
|---|---|
| Build a new Mini Program from scratch and don't know the order | `references/en/00-getting-started.md` |
| Understand the directory structure, every field in `app.json`, and build configuration | `references/en/01-project-and-config.md` |
| Write pages, data binding, events, lifecycle, WXS | `references/en/02-syntax-reference.md` |
| Which built-in component to use, custom components, behaviors, slots | `references/en/03-components-reference.md` |
| Look up what an API is called, how to call it, and its limitations | `references/en/04-api-reference.md` |
| Login, sessions, openid/unionid, phone numbers, avatar and nickname | `references/en/05-login-and-user-system.md` |
| Request wrapper, domains, auth, upload/download, WebSocket | `references/en/06-network-and-backend.md` |
| Use Cloud Development to do without a server (cloud functions/database/storage/cloud calls) | `references/en/07-cloud-development.md` |
| Integrate WeChat Pay, create orders, callbacks, refunds, reconciliation | `references/en/08-wechat-pay.md` |
| Filing, privacy policy, category qualifications, content security, passing review | `references/en/09-compliance-and-review.md` |
| Slow startup, lag, oversized package, low experience score | `references/en/10-performance.md` |
| Upload, submit for review, gradual rollout, monitoring, analytics, rollback | `references/en/11-release-and-operations.md` |
| Traffic Master ads, transaction components, viral sharing, subscription messages | `references/en/12-monetization-and-growth.md` |
| Hit a weird bug—check the pitfalls list first | `references/en/13-pitfalls.md` |
| Security self-check (privilege escalation, injection, key leakage) | `references/en/14-security.md` |
| Real-device debugging, automated testing, CI upload | `references/en/15-debugging-and-testing.md` |
| UI specs, WeUI, dark mode, responsive design | `references/en/16-design-and-interaction.md` |

Supporting assets:

- `assets/templates/minimal/` — minimal runnable project (tabBar + request wrapper + login), ready to copy and use
- `assets/templates/cloudbase/` — Cloud Development project (cloud functions + database + call examples)
- `assets/snippets/` — single-file code snippets (request wrapper, login, payment, poster, privacy popup, subpackage configuration…)
- `scripts/new-project.ps1` — one-click copy of a template with AppID replacement

---

## 3. Workflow A: Creating a New Mini Program from Scratch

> Goal: a complete project that runs, can be submitted for review, and can launch. Every step has a clear artifact and a way to verify it.

### Step 1: Confirm feasibility and category (30 minutes, don't skip)

- Define a "one-sentence feature": who it is for, what problem it solves, and what the core interaction is.
- Find the closest category on [Service Categories](https://developers.weixin.qq.com/miniprogram/product/material/), and **check clearly whether qualifications are required** (e.g., healthcare, finance, education, live streaming, recruitment, and real estate all require extra qualifications).
- Individual entity: cannot do payments, cannot do e-commerce, and has limited categories—tools/content only. **If you want to commercialize, you must use a company entity.**
- Check whether the feature falls into a platform-prohibited/restricted area (virtual payments, inducing sharing, lotteries, multi-level distribution, purchasing-agent rebates).

**Deliverable**: one-sentence positioning + category + entity type + list of required qualifications.

### Step 2: Registration and verification (1–3 days)

1. [mp.weixin.qq.com](https://mp.weixin.qq.com) → Register Now → Mini Program → email activation → register entity information.
2. Company entities complete **WeChat Verification** (CNY 300/year); otherwise you cannot use payments, the phone number component, or some open capabilities.
3. Record the **AppID**; as soon as AppSecret is generated, store it in your password manager and backend environment variables.

**Deliverable**: AppID in place, AppSecret exists only on the server.

### Step 3: Filing (1–20 business days; the earlier the better)

- Entry: Public Platform → Settings → Basic Settings → Mini Program Filing.
- Required: entity documents, ID card of the legal representative/person in charge, phone number, service content type, emergency contact, letter of commitment.
- You can develop and debug before filing is approved (using the trial version), but **you cannot publish/launch**.
- See the filing section of `references/en/09-compliance-and-review.md` for details.

### Step 4: Set up the project (1 hour)

```powershell
# Generate a project in the workspace
pwsh -File "<skill目录>\scripts\new-project.ps1" -Name my-mp -Template minimal -AppId wx1234567890abcdef
```

Or manually: WeChat DevTools → New Project → select a directory → enter AppID → choose template "No Cloud Services / Cloud Development".

Four things you must do immediately:
1. In `project.config.json`, confirm `appid`, `compileType: "miniprogram"`, and `libVersion` (base library version).
2. In `app.json`, fill in `pages`, `window`, `tabBar` (if needed), `style: "v2"`, and `lazyCodeLoading: "requiredComponents"`.
3. Create `utils/request.js` (unified requests, auth, error handling); don't write bare `wx.request` on every page.
4. Create `config/env.js` to distinguish baseURLs for development/trial/production environments.

**Deliverable**: compiles and previews in DevTools.

### Step 5: Implement the core loop (the bulk of the work)

Suggested order (get it working first, then polish):

```
Page skeleton (wxml + wxss, using WeUI or custom design tokens)
  → Data layer (request wrapper + API integration / or cloud functions)
  → Login session (silent login + request authorization only when needed)
  → Core interactions (list/form/detail/payment)
  → Empty, loading, and error states, plus retry on failure
  → Experience details such as sharing, subscription messages, and back-to-top
```

Cross-check while writing code: `02-syntax-reference.md` (syntax) → `03-components-reference.md` (components) → `04-api-reference.md` (APIs).

### Step 6: Configure privacy and domains (must do before launch, otherwise production will be unusable)

1. "Development Management → Development Settings → Server Domains": configure all four types: request / uploadFile / downloadFile / socket.
2. "Settings → Service Content Declaration → User Privacy Protection Guidelines": declare, item by item, the information you actually collect (location, album, phone number, clipboard, contacts, microphone…).
3. Integrate the privacy popup in code (`wx.getPrivacySetting` + `<button open-type="agreePrivacyAuthorization">`); for a template see `assets/snippets/privacy-popup.md`.
4. Confirm `sitemap.json` and `requiredPrivateInfos` in `app.json` (if you use `getLocation` or `chooseLocation`, you must declare them).

### Step 7: Self-check and submit for review

Tick off each item in the **rejection checklist** of `references/en/09-compliance-and-review.md`, then:

```
DevTools → Upload → version number + notes
Public Platform → Version Management → Submit for Review (fill in feature pages, category, test account)
Review passed → Publish (full or staged rollout)
```

### Step 8: After launch

- Open "Operations Center" to check error logs, and "Performance Monitoring" to check startup time.
- Analytics: `wx.reportEvent` / `wx.reportAnalytics` or a self-built solution.
- Set up a version rollback plan: after review passes, roll out to 10% first → observe → full rollout.

---

## 4. Workflow B: Taking Over an Existing Mini Program (Health-Check Checklist)

Run through these in order; each one can reach a conclusion within 5 minutes:

1. **Bundle size**: in DevTools "Details → Basic Information", check the main package/subpackage sizes; warn when the main package is > 1.8MB.
2. **Base library**: whether `libVersion` in `project.config.json` matches "Settings → Basic Settings → Minimum Base Library Version"; and whether user coverage is high.
3. **Domains**: `grep -r "https://" --include=*.js` to find all hardcoded domains and check whether they are all on the whitelist.
4. **Secrets**: `grep -rniE "appsecret|api[_-]?key|secret|token" --include=*.js` to see if anything is hardcoded.
5. **Privacy**: search for privacy APIs such as `wx.getLocation|chooseMedia|getPhoneNumber|getClipboardData|chooseAddress` and confirm that the admin console guidelines declare them.
6. **setData abuse**: search `setData(` for whole-table data, large arrays, or the full `this.data`.
7. **Lifecycle**: whether `onLaunch` in `app.js` performs time-consuming synchronous operations (blocking startup).
8. **Deprecated APIs**: search for `wx.getUserInfo`, `wx.createLivePlayerContext` (legacy), and `wx.getSystemInfo` (recommend switching to granular APIs such as `getWindowInfo`).
9. **Debug leftovers**: `console.log`, test-environment baseURLs, hardcoded test phone numbers.
10. **Review risk**: whether there are placeholder pages such as "Feature under development", "Coming soon", or "Tap to open external link".

Output a health-check report before deciding what to fix first.

---

## 5. Workflow C: Troubleshooting Playbook

Mini Program errors fall into four layers, ordered from top to bottom:

```
① Compile/build errors → red text in the console, usually JSON syntax, paths, or undeclared components
② Logic errors → JS exceptions; check AppData and Sources breakpoints
③ API errors → fail callback / errMsg; check errCode (focus: domains, permissions, quota, signatures)
④ Rendering issues → styles not taking effect or broken layout; check WXML structure and wxss selectors
```

Quick reference for common symptoms:

| Symptom | Most likely cause | Fix |
|---|---|---|
| White screen on a real device, works in DevTools | Domain not configured / ES6-to-ES5 disabled / Node API used | Configure domains, enable "Enhanced Compilation", check `require` |
| `request:fail url not in domain list` | Server domain not configured | Add the domain in the admin console + restart DevTools |
| `request:fail ssl handshake failed` | Incomplete certificate chain / low TLS version | Test with SSL Labs and add intermediate certificates |
| Tapping the phone number button does nothing | Quota exhausted / not verified / not a company entity | Check errno 1400001; top up or switch solutions |
| Privacy API silently fails | Guidelines don't declare that information | Add the declaration in the admin console, resubmit for review |
| Images don't display | http used / domain not configured / local temp path expires across pages | Use https or a CDN |
| Subpackage page 404 | Wrong `subPackages` path / absolute path used | Paths are relative to the subpackage root |
| View doesn't update after `setData` | Directly modifying `this.data.xxx` / wrong key path | Use `setData`; for arrays use `'list[0].a'` |
| Share card has no image | Image ratio isn't 5:4 / size > 128KB | Use 500x400, <128KB |
| Review rejected for "category mismatch" | Actual features exceed the selected category | Add a category or remove features |

See `references/en/13-pitfalls.md` for a more complete list.

---

## 6. Common DevTools and CLI Commands

```powershell
# Install location (default on Windows)
"C:\Program Files (x86)\Tencent\微信web开发者工具\cli.bat"

# Common commands
cli.bat open --project "D:\code\my-mp"                 # Open the project
cli.bat preview --project "D:\code\my-mp" --qr-format terminal
cli.bat upload --project "D:\code\my-mp" -v "1.0.0" -d "首次提审"
cli.bat auto --project "D:\code\my-mp" --auto-port 9420 # Automation port (works with miniprogram-automator)
cli.bat quit                                            # Quit
```

> The CLI requires enabling "Settings → Security Settings → Service Port" in DevTools first.

For CI upload (without opening the GUI), you can use [miniprogram-ci](https://www.npmjs.com/package/miniprogram-ci):

```js
const ci = require('miniprogram-ci')
const project = new ci.Project({ appid, type: 'miniProgram', projectPath, privateKeyPath, ignores: ['node_modules/**/*'] })
await ci.upload({ project, version: '1.0.0', desc: 'CI', setting: { es6: true, minify: true } })
```

The private key is downloaded from "Development Management → Development Settings → Mini Program Code Upload Key"; pay attention to the IP whitelist.

---

## 7. Official Documentation Index (check here first when writing code—don't guess)

| Topic | URL |
|---|---|
| Framework overview | https://developers.weixin.qq.com/miniprogram/dev/framework/ |
| Global/page configuration | https://developers.weixin.qq.com/miniprogram/dev/reference/configuration/app.html |
| WXML | https://developers.weixin.qq.com/miniprogram/dev/reference/wxml/ |
| WXSS | https://developers.weixin.qq.com/miniprogram/dev/framework/view/wxss.html |
| Built-in components | https://developers.weixin.qq.com/miniprogram/dev/component/ |
| API overview | https://developers.weixin.qq.com/miniprogram/dev/api/ |
| Server-side APIs | https://developers.weixin.qq.com/miniprogram/dev/OpenApiDoc/ |
| Cloud Development | https://developers.weixin.qq.com/miniprogram/dev/wxcloudservice/wxcloud/ |
| WeChat Pay (APIv3) | https://pay.weixin.qq.com/doc/ |
| Filling in the Privacy Protection Guidelines | https://developers.weixin.qq.com/miniprogram/dev/framework/user-privacy/ |
| Privacy agreement development guide | https://developers.weixin.qq.com/miniprogram/dev/framework/user-privacy/PrivacyAuthorize.html |
| Phone number quick verification component | https://developers.weixin.qq.com/miniprogram/dev/framework/open-ability/getPhoneNumber.html |
| Filing guide | https://developers.weixin.qq.com/miniprogram/product/record/record_guidelines.html |
| Service categories and qualifications | https://developers.weixin.qq.com/miniprogram/product/material/ |
| Operating guidelines (red lines) | https://developers.weixin.qq.com/miniprogram/product/reject.html |
| Performance optimization | https://developers.weixin.qq.com/miniprogram/dev/framework/performance/ |
| Experience score audit | https://developers.weixin.qq.com/miniprogram/dev/framework/audits/audits.html |
| Security guidelines | https://developers.weixin.qq.com/miniprogram/dev/framework/security.html |
| Base library changelog | https://developers.weixin.qq.com/miniprogram/dev/framework/release/ |
| WeUI component library | https://github.com/Tencent/weui-wxss |
| Developer community (search errors) | https://developers.weixin.qq.com/community/minihome |

**Version-dependent facts (base library versions, billing prices, review rules) change**: confirm them in the official documentation before writing them into code; don't copy numbers from memory.

---

## 8. Code Conventions for Mini Programs in This Project

Follow these by default when writing code; don't introduce extra styles:

- **Modules**: CommonJS (`require`/`module.exports`); enable "Build npm" when you need npm packages. ESM also works, but mixing the two causes problems—use one consistently across the project.
- **Async**: always promisify first, then use `async/await`; put the wrapper in `utils/promise.js` (`wx.request` and other callback APIs). Don't fill the code with callback pyramids.
- **Directories**: `pages/`, `components/`, `utils/`, `services/` (APIs), `config/`, `static/` (skip images here if you use a CDN). One directory per page, with the four files sharing the same name.
- **Styles**: use rpx; extract colors/font sizes/spacing into CSS variables in `app.wxss`; inline magic numbers are forbidden.
- **Naming**: events `onXxx`, APIs `getXxx/postXxx`, component properties kebab-case.
- **Error handling**: the `request` wrapper handles toast + reporting uniformly; pages handle only business branches.
- **Comments**: write only "why", not "what".
- **Don't**: don't do time-consuming synchronous work in `onLaunch`; don't make unconditional repeated requests in `onShow`; don't use `wx.getSystemInfoSync` for layout calculations (use `wx.getWindowInfo` + `wx.getMenuButtonBoundingClientRect`).

---

## 9. Typical Scenarios Quick Reference (copy directly)

| Scenario | Approach | Snippet |
|---|---|---|
| Silent login | `wx.login` → exchange code for token → store in storage → attach token in request header | `assets/snippets/login.js` |
| Login session expired | Intercept 401 → login again → replay the original request | `assets/snippets/request.js` |
| Get avatar and nickname | `chooseAvatar` button + `type="nickname"` input | `assets/snippets/avatar-nickname.md` |
| Privacy popup | `getPrivacySetting` + `agreePrivacyAuthorization` button | `assets/snippets/privacy-popup.md` |
| Pull-up load pagination | `onReachBottom` + `loading` lock + `hasMore` | `assets/snippets/pagination.md` |
| Generate share poster | Canvas 2D draw → `canvasToTempFilePath` → save to album | `assets/snippets/poster.md` |
| WeChat Pay | Backend creates order → `wx.requestPayment` → idempotent backend callback | `assets/snippets/pay.md` |
| Subscription messages | `wx.requestSubscribeMessage` → backend `subscribeMessage.send` | `assets/snippets/subscribe.md` |
| Subpackages | `subPackages` + `preloadRule` in `app.json` | `assets/snippets/subpackage.md` |
| Skeleton screen | First-screen placeholder + switch once data arrives | `assets/snippets/skeleton.md` |

---

## 10. Final Check Before You Start

- [ ] Do I have an AppID? Is the entity a company or an individual? (Determines whether payments/phone numbers are available)
- [ ] Is the category chosen? Are qualifications required?
- [ ] Where is the backend? Is the domain filed? Is it HTTPS?
- [ ] Will it collect personal information? If yes → you must write the privacy guidelines first
- [ ] Will the main package exceed 2MB? Do you need subpackages?
- [ ] Has filing started?

If any item is uncertain, answer it before writing code—otherwise the cost of rework later is tenfold.
