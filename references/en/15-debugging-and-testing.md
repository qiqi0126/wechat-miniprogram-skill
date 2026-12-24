# 15 · Debugging and Testing

## I. The Full Landscape of Debugging Methods

| Method | Best For | Limitations |
|---|---|---|
| Simulator + debugger | Day-to-day development | Differs from a real device |
| Debugging on a real device (scan code) | Verifying the real environment | Slightly slower |
| Debugging on a real device 2.0 | When full debugging capability is needed | Requires base library support |
| vConsole | Online troubleshooting | Must be enabled manually |
| Real-time logs | Viewing logs online | Requires reporting code |
| Packet capture | API issues | Requires installing a certificate |
| Performance panel | Jank | — |

### 1.1 Settings You Must Enable in the Developer Tools

- Details → Local Settings → Enhanced Compilation (must enable)
- Do not verify valid domains (development only)
- Compress on upload (must enable)
- Debugger → AppData / Storage / Network / Console / Sources
- "Compile mode": lets you specify the launch page + parameters, saving you from clicking in every time

**Compile mode** is very useful: configure `pages/detail/index?id=123` for "Product Details" and jump straight there in one click.

### 1.2 Debugging on a Real Device

Tools → Debug on a real device → scan the code. Operations on the phone sync to the debugger in the tools.

Limitations: network requests and the behavior of some APIs still differ from online (especially domain verification).

### 1.3 Online Logs

```js
const logger = wx.getRealtimeLogManager()
logger.info('下单', { orderId, goodsId })
logger.warn('库存不足', { goodsId })
logger.error('支付回调失败', { orderNo, errMsg })
```

View them in the admin console under "Development Management → Operations Center → Real-time Logs", with filtering by user/time. **Essential for launch**.

Combine with your own reporting (`utils/report.js`) for a complete trace.

### 1.4 Packet Capture

1. Connect the phone to the computer's hotspot and set the proxy to the computer's IP:8888 (charles).
2. Visit `chls.pro/ssl` in the phone browser to install the certificate.
3. On iOS you also need to trust it manually under "Settings → General → About → Certificate Trust Settings".
4. On Android 7+ you need to install the certificate into the system certificate store (requires root, or use Android 7 or lower / an emulator).

Mini Programs validate certificates, so if you cannot capture traffic, check whether the certificate is trusted.

---

## II. Logging Conventions

```js
// ✅ Structured
console.log('[order] create', { orderId, amount, source: 'cart' })

// ❌ Bare print
console.log(orderId)
```

Levels:
- `info`: key business milestones (order creation, payment, login)
- `warn`: recoverable anomalies (retry succeeded)
- `error`: errors that a human needs to look at

**Production environment**:
- Keep `warn/error`; strip the detailed data from `info` (or sample it).
- Never log phone numbers, ID numbers, or tokens.
- Give every request a `requestId` so frontend and backend logs can be correlated.

---

## III. Automated Testing

### 3.1 miniprogram-automator (official)

Requires enabling the "Service Port" in the developer tools, or using `cli auto`.

```bash
npm i miniprogram-automator jest -D
```

```js
// test/e2e/index.test.js
const automator = require('miniprogram-automator')

let miniProgram

beforeAll(async () => {
  miniProgram = await automator.launch({
    projectPath: process.cwd(),
    cliPath: 'C:\\Program Files (x86)\\Tencent\\微信web开发者工具\\cli.bat'
  })
}, 60000)

afterAll(async () => {
  await miniProgram.close()
})

test('首页能加载并展示列表', async () => {
  const page = await miniProgram.reLaunch('/pages/index/index')
  await page.waitFor(1000)

  const list = await page.$$('.goods-item')
  expect(list.length).toBeGreaterThan(0)

  const title = await page.$('.page-title')
  expect(await title.text()).toBe('首页')
})

test('点击商品进入详情', async () => {
  const page = await miniProgram.currentPage()
  const item = await page.$('.goods-item')
  await item.tap()
  await miniProgram.waitFor(800)

  const current = await miniProgram.currentPage()
  expect(current.path).toBe('pages/detail/index')
})
```

Common APIs:

| API | Purpose |
|---|---|
| `automator.launch({...})` | Launch |
| `miniProgram.reLaunch(path)` | Open a page |
| `page.$(selector)` | Query a single element |
| `page.$$(selector)` | Query multiple elements |
| `element.tap()` | Tap |
| `element.input(value)` | Type input |
| `element.text()` | Get text |
| `page.data()` | Get page data |
| `page.setData({})` | Change data |
| `page.callMethod(name, ...args)` | Call a method |
| `miniProgram.mockWxMethod(...)` | Mock an API |
| `miniProgram.evaluate(fn)` | Execute in the logic layer |
| `page.waitFor(ms)` | Wait |

Mocking the network:

```js
await miniProgram.mockWxMethod('request', (options) => {
  options.success({ statusCode: 200, data: { code: 0, data: { list: [] } } })
})
```

### 3.2 Unit Testing (Pure Functions)

Mini Programs have no official unit testing framework, but pure logic (the pure functions in utils and services) can be tested with Jest:

```js
// utils/format.js
function money(cents) { return (cents / 100).toFixed(2) }
module.exports = { money }

// __tests__/format.test.js
const { money } = require('../utils/format')
test('money', () => {
  expect(money(100)).toBe('1.00')
  expect(money(0)).toBe('0.00')
  expect(money(1234)).toBe('12.34')
})
```

`jest.config.js`:

```js
module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.js'],
  moduleFileExtensions: ['js', 'json']
}
```

**Extract business logic into pure functions** so it can be tested. That is a natural outcome of good architecture.

### 3.3 The Test Pyramid (Mini Program Edition)

```
        E2E (3–10 core flows)      ← automator
     Integration (pages + mocked APIs)
   Unit (utils / calculations / state machines)     ← jest
```

**Chasing high coverage is not recommended**; focus on guaranteeing:
- The login flow
- Order → payment → result
- Core lists/forms

---

## IV. CI/CD

### 4.1 Minimal Pipeline

```yaml
# .github/workflows/mp.yml
name: miniprogram

on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 18 }
      - run: npm ci
      - run: npm test
      - name: Upload to WeChat
        run: node scripts/upload.js
        env:
          APPID: ${{ secrets.MP_APPID }}
          VERSION: ${{ github.run_number }}
          MP_PRIVATE_KEY: ${{ secrets.MP_PRIVATE_KEY }}
```

In `scripts/upload.js`, write `MP_PRIVATE_KEY` to a temporary file and then pass it to `miniprogram-ci`.

### 4.2 Automating the Submission

`miniprogram-ci` supports uploading, but **submission for review still has to be done in the admin console** (or through a third-party platform API). Semi-automation is enough:

```
CI upload → submit for review manually in the admin console → review approved → publish manually
```

### 4.3 Pre-release Check Script

```js
// scripts/preflight.js
const fs = require('fs')
const path = require('path')

const problems = []

// 1. Check for hard-coded domains
// 2. Check for console.log
// 3. Check that package.json has no uncommitted changes
// 4. Check the main package size
// 5. Check that the appid in project.config.json is correct

if (problems.length) {
  console.error('❌ 预检失败:\n' + problems.join('\n'))
  process.exit(1)
}
console.log('✅ 预检通过')
```

---

## V. Designing Test Cases

### 5.1 Must-Test Checklist

| Category | Cases |
|---|---|
| First entry | New user, no cache, no authorization |
| Login | Browsing while logged out, successful login, failed login, expired login |
| Lists | With data, empty data, loading, load failure, pull-up loading, pull-down refresh |
| Forms | Required-field validation, format validation, overly long input, special characters, repeated taps while submitting |
| Payment | Normal payment, cancelled payment, failed payment, no callback after payment |
| Back navigation | Hardware back, navigation back, data refresh after going back |
| Network | Weak network, disconnected network, timeout, switching networks |
| Permissions | Guidance after denial, re-enabling in settings |
| Edge cases | Overly long text, emoji, zero amount, negative numbers, very large numbers, image load failure |
| Device models | iOS / Android / small screen / large screen / full-screen |

### 5.2 Designing Error States (Audits Will Check This)

Every data page must have three states:

```xml
<!-- Loading -->
<view wx:if="{{ loading }}" class="state">加载中...</view>

<!-- Empty state -->
<view wx:elif="{{ !list.length }}" class="state">
  <image src="/static/empty.png" class="empty-img" />
  <text>暂无数据</text>
  <button bindtap="reload">刷新</button>
</view>

<!-- Error state -->
<view wx:elif="{{ error }}" class="state">
  <text>加载失败，请检查网络</text>
  <button bindtap="reload">重试</button>
</view>

<!-- Normal -->
<block wx:else>
  <view wx:for="{{ list }}" wx:key="id">...</view>
</block>
```

**A page without the three states is guaranteed to be called out by users as a "blank screen" after launch.**

---

## VI. Performance Testing

| Item | Method | Target |
|---|---|---|
| Startup time | Cold start on a real device, stopwatch or `getPerformance` | < 2s |
| First-screen rendering | Simulator Audits | > 85 points |
| List scrolling | Scroll 100 rows of data and watch the frame rate | No noticeable jank |
| setData time | Debugger Performance | < 50ms per call |
| Memory | Enter and leave the page repeatedly and see whether it keeps growing | Does not keep growing |
| Weak network | Switch the tools to 3G | Skeleton screen, still operable |

---

## VII. Common Debugging Techniques

| Need | Technique |
|---|---|
| Jump straight to a page | Use compile mode to specify the page + parameters |
| Simulate different environments | `wx.getAccountInfoSync().miniProgram.envVersion` is `develop` in the tools |
| Simulate being logged out | Clear storage or add a switch |
| Simulate an API failure | Network panel → right-click a request → block, or use a mock |
| See real requests | Network panel, or packet capture |
| Change data and see the result | Edit directly in the AppData panel |
| Diagnose style issues | Select the node in the Wxml panel and inspect the computed style |
| See console on a real device | Debug on a real device, or use vConsole |
| See logs online | Real-time logs |
| Reproduce a user's issue | Ask the user for "device model + WeChat version + steps to reproduce + screenshot" |

### Temporarily Enabling vConsole (for Online Troubleshooting)

```js
// Enable only under specific conditions, e.g. the URL has debug=1 and the current user is an admin
if (options.query.debug === '1' && isAdmin) {
  const vConsole = require('./vconsole.min.js')
  new vConsole()
}
```

**Note**: do not ship vConsole to everyone in the production package (review may treat it as leftover debug code).

---

## VIII. Setting Up Test Environments

| Environment | Purpose | Data |
|---|---|---|
| develop | Local development | Fake data / development database |
| trial (trial build) | Internal acceptance | Test database, close to production |
| release (production) | Online | Production database |

Identify the trial build with `wx.getAccountInfoSync().miniProgram.envVersion === 'trial'` and point it at the test environment domain.

**You must have a test environment where you can freely synthesize data**, otherwise testing will pollute production data.
