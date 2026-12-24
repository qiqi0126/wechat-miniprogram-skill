# 11 · Release and Operations

## 1. Version System

| Version | Who uses it | How it is produced |
|---|---|---|
| Development build | Developers themselves | "Preview" / compile in DevTools |
| Experience build | Experience members (up to 90) | Set as the experience build in the admin console after "Upload"; scan the code to enter |
| Review build | Reviewers | Pulled by the platform after submitting for review |
| Production build | All users | "Publish" after approval |

**The experience build is the most important verification step before submitting for review**: have someone else (not the developer) scan the code with their WeChat; this surfaces a large number of permission, cache, and account-state issues.

---

## 2. Upload

### 2.1 Manual Upload

DevTools → "Upload" in the top-right corner → enter a version number + project notes → upload.

Version number convention: `major.minor.patch` (e.g. `1.2.3`). WeChat does not enforce it, but **uploading the same version number repeatedly is rejected** (you can bump the build number, e.g. `1.2.3` → `1.2.4`).

Write project notes clearly: "Fix order list pagination; add a coupon entry; integrate privacy authorization".

### 2.2 CLI Upload

```powershell
# WeChat DevTools CLI
& "C:\Program Files (x86)\Tencent\微信web开发者工具\cli.bat" upload `
  --project "D:\code\my-mp" `
  -v "1.2.3" `
  -d "CI 自动构建"
```

Prerequisite: "Settings → Security Settings → Service Port" is enabled in DevTools.

### 2.3 CI Upload (miniprogram-ci)

```bash
npm i miniprogram-ci -D
```

```js
// scripts/upload.js
const ci = require('miniprogram-ci')

const project = new ci.Project({
  appid: process.env.APPID,
  type: 'miniProgram',
  projectPath: process.cwd(),
  privateKeyPath: './private.key',
  ignores: ['node_modules/**/*', 'scripts/**/*', '*.md']
})

;(async () => {
  const result = await ci.upload({
    project,
    version: process.env.VERSION || '1.0.0',
    desc: process.env.DESC || 'CI',
    setting: {
      es6: true,
      es7: true,
      minify: true,
      autoPrefixWXSS: true
    },
    onProgressUpdate: console.log
  })
  console.log(result)
})().catch((e) => { console.error(e); process.exit(1) })
```

**Upload key**: Mini Program admin console → Development Management → Development Settings → Mini Program code upload key → generate and download (shown only once). An IP allowlist can be configured.

Security: store the key in a CI secret variable — **never commit it to the repository**.

---

## 3. Submit for Review

### 3.1 Process

```
Public Platform → Version Management → Development Version → select version → Submit for Review
  → enter feature pages (3–5 paths)
  → enter a test account (if login is required)
  → select a service category
  → additional notes (optional, but very useful)
  → submit
```

### 3.2 Review Duration

- Usually 1–3 business days
- 5–7 days before holidays or major sales
- The first submission is usually slower (qualifications need to be reviewed)

### 3.3 How to Write the Review Notes

```
This update:
1. Fixed duplicate loading caused by order list pagination (addresses the previous version's "abnormal function" rejection)
2. Added a coupon claim entry in the middle of the home page
3. Integrated the user privacy protection guidelines; no permissions are requested on first entry
Test account: test01 / 123456 (page: Me → Log in)
```

**Write clearly "what changed + which rejection it addresses"**; the approval rate is noticeably higher.

### 3.4 Can Code Be Changed During Review?

You can keep developing, but you **must not upload a new version to overwrite the version under review** (it interrupts the review). If you need changes, wait for the result or withdraw and resubmit.

---

## 4. Publishing

### 4.1 Full Release

Approved → Version Management → Online Version → Publish.

Users will not update immediately: the new version is only pulled on a **cold start**. An already-open Mini Program must be exited and reopened.

### 4.2 Staged Release

Supports percentage-based rollout (e.g. 10% → 30% → 50% → 100%).

- Suitable for major versions and changes to payments or core flows.
- You can click "Stop Publishing" at any time to roll back to the previous version.
- During the staged rollout, use the "experience build" to compare old and new behavior.

### 4.3 Forced Update

```js
// app.js
checkUpdate() {
  const um = wx.getUpdateManager()
  um.onCheckForUpdate((res) => {})
  um.onUpdateReady(() => {
    wx.showModal({
      title: '更新提示',
      content: '新版本已准备好，是否重启应用？',
      showCancel: false,
      success: () => um.applyUpdate()
    })
  })
  um.onUpdateFailed(() => {
    wx.showModal({ title: '更新失败', content: '请删除小程序后重新搜索打开' })
  })
}
```

**Note**: `getUpdateManager` only takes effect in the production version; it does not trigger in development or experience builds.

### 4.4 Rollback

- During a staged release: click "Stop Publishing".
- Already fully released: **you cannot roll back directly**; you can only resubmit the previous version's code for review (you may apply for expedited review).
- Therefore: **always run a staged rollout for major changes**.

---

## 5. Monitoring

### 5.1 Built into the Mini Program Admin Console

| Module | What to watch |
|---|---|
| Operations Center → Error Logs | JS errors and API errors, aggregated by version/device model |
| Operations Center → Performance Monitoring | Startup time, page time |
| Data Analytics → Visit Analytics | UV/PV, retention, sources |
| Data Analytics → User Profile | Region, device model, gender |
| Real-time Logs | Logs you report yourself (`getRealtimeLogManager`) |

**Error logs are a must-check**: look once within 2 hours of releasing a new version to see whether new errors are spiking.

### 5.2 Self-built Reporting

```js
// utils/report.js
function report(type, payload) {
  const sysInfo = wx.getWindowInfo()
  wx.request({
    url: `${baseURL}/api/log`,
    method: 'POST',
    data: {
      type,
      payload,
      version: getApp().globalData.version,
      brand: sysInfo.brand,
      model: sysInfo.model,
      system: sysInfo.system,
      time: Date.now()
    },
    fail: () => {}   // Do not retry on reporting failure
  })
}

// Global errors
App({
  onError(err) { report('js_error', { msg: err }) },
  onUnhandledRejection(res) { report('promise_error', { reason: String(res.reason) }) },
  onPageNotFound(res) { report('page_not_found', { path: res.path }) }
})
```

Third-party services (Sentry, Fundebug, Tencent Cloud frontend monitoring) can also be used, but pay attention to **cross-border data transfer and privacy compliance**.

### 5.3 Key Metrics Dashboard

| Metric | Alert threshold |
|---|---|
| JS error rate | > 1% |
| API failure rate | > 3% |
| Payment success rate | < 95% (investigate missed orders) |
| Startup time P90 | > 3s |
| First-screen blank rate | > 0.5% |
| Day-over-day DAU | Drop > 30% |

---

## 6. Event Tracking and Data Analysis

### 6.1 Three Types of Event Tracking

| Type | Purpose | Implementation |
|---|---|---|
| Exposure tracking | Whether an element was seen | `IntersectionObserver` + reporting |
| Click tracking | User behavior | Report in the event handler |
| Page tracking | Path analysis | Report in `onShow` / `onHide` |

```js
// Page dwell time
onShow() { this._enter = Date.now() },
onHide() { report('page_stay', { page: this.route, duration: Date.now() - this._enter }) },
```

### 6.2 Funnel

```
Home page exposure → Product detail → Add to cart → Submit order → Payment successful
```

Count users at each step to find the biggest drop-off point. **Optimize the step with the largest drop-off**, not based on gut feeling.

### 6.3 Official WeChat Analytics

"Data Analytics" in the admin console shows: traffic sources (scan/search/share/official account), user retention, page visit paths, and device model distribution. **Look at official data first, then consider building your own.**

---

## 7. Production Issue Troubleshooting Process

```
1. Confirm the symptom: which version, which device model, which operation path, is it reproducible
2. Check error logs: filter by version in the Operations Center
3. Check real-time logs: key checkpoints that you report yourself
4. Reproduce: use the same device model/WeChat version and follow the same path
5. Locate: bisect (disable a module to see whether it recovers)
6. Stop the bleeding: backend switch / config degradation / remove the entry
7. Fix: change code → submit for review → staged rollout
```

### Stop-gap Measures (No Code Changes)

| Measure | Description |
|---|---|
| Backend switch | Return empty data / disable the feature |
| Config center | Frontend fetches config to control entry visibility |
| Version number blacklist | Backend detects old versions and returns degraded content |
| Stop the staged rollout | Stop immediately during a staged release |
| Emergency page takedown | The admin console can mark certain pages as inaccessible (limited) |

**Recommendation**: give core features a "switch" from day one so they can be turned off within 1 minute when problems occur.

---

## 8. User Feedback

| Channel | Description |
|---|---|
| Customer service messages | `<button open-type="contact">`, viewed under "Customer Service" in the admin console |
| Feedback page | `<button open-type="feedback">` |
| Official account/community | Operations side |
| In-app feedback form | Self-built, with logs |

**Customer service messages need someone on duty**, especially for transactions. Review also checks whether a customer service entry exists.

---

## 9. Release Discipline (Mandatory)

- [ ] Before submitting for review, complete the self-check list in `09-compliance-and-review.md`
- [ ] Increment the version number and write clear notes
- [ ] Major changes must go through a staged rollout (start at 10%)
- [ ] Check error logs within 2 hours after release
- [ ] For changes to payments/login/core flows, there must be a rollback plan before release
- [ ] Do not release major versions on Friday afternoon
- [ ] Do not release before holidays (slow review, no one on duty)
- [ ] During the staged rollout, designate someone to click "Stop Publishing"
- [ ] For every release, record: version number, time, content, owner

---

## 10. Common Release Incidents and Lessons

| Incident | Cause | Prevention |
|---|---|---|
| Blank screen in production | Domains not fully configured / hardcoded config | Walk through the entire flow in the production environment before submitting for review |
| All payments failed | Merchant certificate expired | Certificate expiration monitoring |
| User data lost | Database migration script error | Back up before migration + staged rollout |
| Review rejected 3 times | Category was wrong all along | Pick the right category the first time |
| Users did not update | No forced update prompt | Add `getUpdateManager` |
| Traffic spike took down the backend | Featured placement launched | Load-test in advance + rate limiting |
| Overnight outage went unnoticed | No alerts | Set alerts to your phone |

---

## 11. Handover and Documentation

Upon project delivery, the following must be in place:

- [ ] Account inventory: Mini Program AppID, merchant ID, Cloud Development environment ID, domains, certificate expiration dates
- [ ] Environment notes: mapping between dev/test/production domains and environment IDs
- [ ] Deployment notes: how the backend is deployed, how cloud functions are uploaded
- [ ] Release process: who has permissions, how to submit for review, how to run a staged rollout
- [ ] Emergency runbook: who to contact first when something goes wrong, where the switches are
- [ ] Key management: who holds keys, where they are stored (password manager / CI secret)
- [ ] Certificate expiration calendar (HTTPS certificates, payment certificates)
