# 06 · Network and Backend

## I. Three Hard Constraints of Mini Program Networking

1. **Only allowlisted domains can be accessed**, and they must use HTTPS.
2. **There are no cookies** (`wx.request` does not send cookies automatically, and `set-cookie` cannot be read either; sessions rely on tokens).
3. **There is no concept of cross-origin** (requests are not restricted by the browser same-origin policy), but this also means **arbitrary external links cannot be accessed**.

Otherwise, networking capabilities are basically the same as in a browser: `fetch` does not exist, so use `wx.request`; `XMLHttpRequest` does not exist.

---

## II. Domain Configuration (Required for Launch)

Path: Official Accounts Platform → Development Management → Development Settings → Server Domains

| Type | APIs Covered | Maximum Count |
|---|---|---|
| request legal domain | `wx.request` | 20 |
| uploadFile legal domain | `wx.uploadFile` | 20 |
| downloadFile legal domain | `wx.downloadFile`, remote `<image>` images (in some cases), canvas drawing of network images | 20 |
| socket legal domain | `wx.connectSocket` | 20 |
| business domain | `web-view` | 20 |

### Rules Checklist

- ✅ Must use HTTPS (TLS 1.2+)
- ✅ Must be a domain with **completed filing**
- ❌ Cannot include a port (`https://api.x.com:8443` is invalid)
- ❌ Cannot use an IP address
- ❌ Cannot use localhost / internal domains
- ❌ Paths have no effect (only domains are matched; adding `/api` does nothing)
- ⚠️ Can only be changed 5 times per month (counted independently for each type); **think carefully before changing**

### Interim Workarounds

- Development: in DevTools, check “Details → Local Settings → Do not verify legal domains” (only applies to the simulator; has no effect on real devices).
- Real-device debugging: “Remote Debug” mode is also subject to allowlist restrictions, so test domains must be configured in advance.
- Temporary workaround: use a filed domain for reverse proxying (e.g. `https://api.yourdomain.com/dev` → internal network).

---

## III. HTTPS and Certificates

Mini Programs have stricter certificate requirements than browsers:

- Must be issued by a trusted CA (Let's Encrypt is acceptable).
- Must provide a **complete certificate chain** (including intermediate certificates). Missing intermediate certificates → Android reports `ssl handshake failed`, while iOS may work normally.
- Self-signed certificates cannot be used.
- Unusual configurations beyond SNI are not supported (basically all standard configurations are supported).
- TLS version ≥ 1.2.

### Self-check Method

```bash
# Use openssl to check whether the certificate chain is complete
openssl s_client -connect api.example.com:443 -showcerts

# Or check online directly
# https://www.ssllabs.com/ssltest/analyze.html?d=api.example.com
```

Differences in behavior between iOS and Android are **the most common production incidents**: iOS is permissive, while Android is strict. You must test on a real Android device before launch.

---

## IV. Request Wrapper (Production Grade)

```js
// utils/request.js
const { getEnv } = require('../config/env')
const { getToken, clearToken, login } = require('./auth')

const TIMEOUT = 15000
let refreshing = null

function buildUrl(url) {
  if (/^https?:\/\//.test(url)) return url
  return getEnv().baseURL + url
}

function request(options = {}) {
  const {
    url,
    method = 'GET',
    data,
    header = {},
    timeout = TIMEOUT,
    silent = false,
    retry = 0,
    showLoading = false
  } = options

  if (showLoading) wx.showLoading({ title: '加载中', mask: true })

  const doRequest = (attempt) => new Promise((resolve, reject) => {
    const token = getToken()
    wx.request({
      url: buildUrl(url),
      method,
      data,
      timeout,
      header: {
        'content-type': 'application/json',
        'x-env': getEnv().envName,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...header
      },
      success: async (res) => {
        if (showLoading) wx.hideLoading()

        // 401: login state invalid → log in again → replay (replay only once)
        if (res.statusCode === 401) {
          if (attempt > 0) {
            clearToken()
            return reject({ code: 401, msg: '登录已失效' })
          }
          try {
            await ensureLogin()
            return resolve(await doRequest(attempt + 1))
          } catch (e) {
            clearToken()
            return reject(e)
          }
        }

        if (res.statusCode < 200 || res.statusCode >= 300) {
          if (!silent) toast(`服务异常(${res.statusCode})`)
          return reject({ code: res.statusCode, msg: '服务异常' })
        }

        // Unified business code: by convention, code === 0 means success
        const body = res.data
        if (body && typeof body.code !== 'undefined' && body.code !== 0) {
          if (!silent) toast(body.msg || '请求失败')
          return reject(body)
        }
        resolve(body)
      },
      fail: (err) => {
        if (showLoading) wx.hideLoading()

        // Network errors can be retried
        const isNetworkErr = /timeout|ERR_|fail/.test(err.errMsg || '')
        if (isNetworkErr && attempt < retry) {
          return setTimeout(() => {
            doRequest(attempt + 1).then(resolve).catch(reject)
          }, 300 * (attempt + 1))
        }
        if (!silent) {
          toast(err.errMsg && err.errMsg.includes('timeout') ? '请求超时，请重试' : '网络异常，请检查网络')
        }
        reject(err)
      }
    })
  })

  return doRequest(0)
}

function ensureLogin() {
  if (refreshing) return refreshing
  refreshing = login().finally(() => { refreshing = null })
  return refreshing
}

function toast(title) {
  wx.showToast({ title, icon: 'none', duration: 2000 })
}

// Syntactic sugar
request.get = (url, data, opts) => request({ url, method: 'GET', data, ...opts })
request.post = (url, data, opts) => request({ url, method: 'POST', data, ...opts })

module.exports = request
```

**What this wrapper handles**: multiple environments, token injection, 401 re-login and replay, unified business codes, error toasts, timeout retries, and silent mode.

---

## V. API Layer Organization (services)

```js
// services/user.js
const request = require('../utils/request')

module.exports = {
  login: (data) => request.post('/api/auth/login', data, { silent: true }),
  profile: () => request.get('/api/user/profile'),
  updateProfile: (data) => request.post('/api/user/profile', data),
  bindPhone: (code) => request.post('/api/auth/phone', { code }),
  logout: () => request.post('/api/auth/logout')
}
```

```js
// pages/mine/mine.js
const userApi = require('../../services/user')

async onShow() {
  const { user } = await userApi.profile()
  this.setData({ user })
}
```

**Rules**: pages do not call `wx.request` directly; API paths are managed centrally; parameters and return types are documented clearly in comments in the service layer.

---

## VI. Upload and Download

### 6.1 Upload

```js
wx.uploadFile({
  url: `${baseURL}/api/upload`,
  filePath: tempFilePath,
  name: 'file',                    // Field name expected by the backend
  formData: { biz: 'avatar' },     // Additional form fields
  header: { Authorization: `Bearer ${token}` },
  success: (res) => {
    // res.data is a string; you need to JSON.parse it yourself
    const data = JSON.parse(res.data)
  },
  fail: (err) => {}
})
```

Key points:
- `uploadFile` **supports only one file per call**; for multiple images, use a loop or `Promise.all` (mind the concurrency limit).
- The returned `res.data` is a **string** and must be parsed with `JSON.parse`.
- For large files (> 10MB), compress them first or switch to chunked upload.
- Use `uploadTask.onProgressUpdate` for upload progress.

```js
const task = wx.uploadFile({ ... })
task.onProgressUpdate(({ progress }) => {
  this.setData({ progress })
})
```

### 6.2 Download

```js
wx.downloadFile({
  url: 'https://cdn.example.com/a.pdf',
  success: (res) => {
    if (res.statusCode === 200) {
      wx.openDocument({ filePath: res.tempFilePath, showMenu: true })
    }
  }
})
```

`downloadFile` has a per-file limit of 200MB, and the domain must be on the `downloadFile` allowlist.

**Images loaded directly with `<image src="https://...">` do not need the downloadFile allowlist** (images use internal loading), but drawing network images on a canvas and calling `getImageInfo` do require the allowlist.

---

## VII. WebSocket

```js
const socket = wx.connectSocket({
  url: 'wss://ws.example.com/chat',
  header: { Authorization: `Bearer ${token}` }
})

socket.onOpen(() => {})
socket.onMessage(({ data }) => {})
socket.onClose((e) => { /* reconnect */ })
socket.onError((e) => {})

socket.send({ data: JSON.stringify(msg) })
socket.close({ code: 1000 })
```

Practical points:

- **A heartbeat is mandatory** (ping once every 30s); otherwise, intermediary layers will drop the connection.
- **Automatic reconnection is mandatory**, with exponential backoff (1s, 2s, 4s…, capped at 30s).
- Switching between foreground and background breaks the connection; check and reconnect in `onShow`.
- The domain must be configured in the `socket` allowlist and must use `wss://`.
- The number of concurrent socket connections per account is limited (about 5); do not create one per page.

```js
function createSocket(url) {
  let ws = null
  let retry = 0
  let heartbeat = null
  let closedByUser = false

  function connect() {
    ws = wx.connectSocket({ url })
    ws.onOpen(() => {
      retry = 0
      heartbeat = setInterval(() => ws.send({ data: '{"type":"ping"}' }), 30000)
    })
    ws.onClose(() => {
      clearInterval(heartbeat)
      if (closedByUser) return
      retry++
      setTimeout(connect, Math.min(1000 * Math.pow(2, retry), 30000))
    })
  }

  return {
    connect,
    send: (d) => ws && ws.send({ data: d }),
    close: () => { closedByUser = true; ws && ws.close() }
  }
}
```

---

## VIII. Backend Options

| Option | Suitable For | Cost |
|---|---|---|
| **WeChat Cloud Development** | Teams without a backend, rapid launches, small-to-medium traffic | Pay-as-you-go, low starting cost |
| **Cloud Hosting** | Existing Docker services, teams wanting to avoid operations | Billed per instance |
| Self-hosted server (Node/Java/Go/PHP) | Existing tech stack, need full control | Operations cost |
| Serverless (Tencent Cloud Functions, Alibaba Cloud FC) | Highly variable traffic | Cold-start latency |

### Trade-offs of Cloud Development

- Pros: authentication is handled for you (`cloud.getWXContext()` gives you openid directly), no domain configuration, no filing needed (cloud function domains are provided by WeChat), and the free tier is usable.
- Cons: the database is document-based (weak for complex queries), you are locked into the WeChat ecosystem, costs are significant once you exceed the quota, and the local debugging experience is mediocre.

**For small-to-medium projects, choose Cloud Development first; migrate to a self-hosted backend once you scale.**

### Minimum Requirements for a Self-hosted Backend

- HTTPS (certificate + filed domain)
- A `/api/auth/login` API
- Token validation middleware
- A unified response format: `{ code, msg, data }`
- An error code table (one that the client can recognize)

---

## IX. API Design Conventions (for Frontend–Backend Alignment)

```json
// Success
{ "code": 0, "msg": "ok", "data": { ... } }

// Business error
{ "code": 10001, "msg": "库存不足", "data": null }

// HTTP-layer errors
401 Unauthorized → 前端触发重登
403 Forbidden    → 提示无权限
429 Too Many Requests → 退避重试
5xx              → 提示稍后重试 + 上报
```

Pagination convention:

```json
{ "code": 0, "data": { "list": [], "total": 100, "page": 1, "pageSize": 10, "hasMore": true } }
```

Use **millisecond timestamps** for all times (to avoid time zone issues) and **fen** for all monetary amounts (integers, to avoid floating-point issues).

---

## X. Weak Networks and Exception Handling

| Scenario | Handling |
|---|---|
| Request timeout | Retry 1–2 times + show “Network is slow” |
| Network disconnected | Listen to `onNetworkStatusChange` and show an offline notice bar |
| Duplicate submission | Button loading state + backend idempotency key |
| List API failure | Show an error state + retry button, not an empty state |
| Image failure | Use `binderror` to swap in a placeholder image |
| Slow first-screen API | Skeleton screen + parallel requests |
| Returning from the background | Check in `onShow` whether a refresh is needed (timestamp) |

```js
// Network status notification
wx.onNetworkStatusChange((res) => {
  if (!res.isConnected) {
    wx.showToast({ title: '网络已断开', icon: 'none' })
  }
})
```

---

## XI. Debugging Tools and Tips

| Method | Purpose |
|---|---|
| DevTools Network panel | Inspect request headers, responses, and timing |
| “Do not verify legal domains” | Local integration testing when domains are not yet configured |
| charles / Fiddler + phone proxy | Capture traffic on a real device (Android requires installing a certificate) |
| `wx.getRealtimeLogManager()` | Production logs, viewable in the admin console |
| Add `x-request-id` on the backend | End-to-end request tracing |
| Load testing (JMeter) | API behavior under concurrency |

**Traffic capture note**: Mini Programs enable certificate validation by default, so Charles cannot capture HTTPS traffic. You need to install the Charles root certificate on the phone and trust it in the system settings; on iOS, you must also enable it under “About → Certificate Trust Settings”.

---

## XII. Common Networking Pitfalls

| Pitfall | Cause | Fix |
|---|---|---|
| Everything fails on a real device, but the simulator works | `urlCheck` is disabled but the domain is not configured | Configure the domain |
| SSL error on Android only | Missing intermediate certificate | Complete the certificate chain |
| Backend receives no data on POST | Backend parses form data, while Mini Programs default to JSON | Change the `content-type` in `header` |
| File upload returns 500 on the backend | `name` field mismatch | Align the field names |
| Requests do not carry the token | Header is rewritten by the gateway / capitalization | Use `Authorization` consistently |
| Intermittent 401 | Token expired + concurrent re-login | Singleton re-login + replay queue |
| WebSocket frequently disconnects | No heartbeat / no reconnection | Add heartbeats and backoff reconnection |
| Intermittent API timeouts | Default timeout is 60s, but the server is slow | Optimize the server + set a 10s timeout on the client |
| Not enough domain changes per month | Limit of 5/month | Plan ahead; use a wildcard domain or reverse proxy |
