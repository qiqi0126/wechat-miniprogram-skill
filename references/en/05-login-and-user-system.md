# 05 · Login and User System

## I. The Essence of WeChat Login

```
小程序                         自己的后端                     微信服务器
   |                               |                              |
   |-- wx.login() ---------------->|                              |
   |<-- code（5分钟一次性）---------|                              |
   |                               |-- code2session(code) ------->|
   |                               |<-- openid, session_key ------|
   |                               |    （+ unionid 可能返回）      |
   |                               |                              |
   |                               |-- 生成自己的 token -----------|
   |<-- token（自定义登录态）-------|                              |
```

**Core understanding**:
- `code` is a credential, not an identity. Use it once and discard it; it is valid for 5 minutes and can be used only once.
- `openid` is the unique user identifier within a Mini Program (the same user has a different openid in different Mini Programs).
- `unionid` is unique across applications under the same WeChat Open Platform account (shared by Official Accounts, Mini Programs, and Apps).
- `session_key` is the key for decrypting sensitive data; **use it only on the backend and never send it to the client**.
- WeChat's session **does not equal** your login state. Your system must have its own token.

---

## II. Backend: code2session

```
GET https://api.weixin.qq.com/sns/jscode2session
  ?appid=APPID
  &secret=SECRET
  &js_code=CODE
  &grant_type=authorization_code
```

Response:

```json
{
  "openid": "oXXXXxx",
  "session_key": "abc123==",
  "unionid": "uXXXXxx",
  "errcode": 0,
  "errmsg": "ok"
}
```

Common errors:

| errcode | Meaning | Resolution |
|---|---|---|
| 40029 | Invalid code | The code has expired or been reused; call `wx.login` again |
| 45011 | Rate limit | Throttle requests; the client backs off and retries |
| 40226 | High-risk user, blocked | Ask the user to try again later |
| 40163 | Code already used | Concurrent or duplicate calls; exchange each code only once |
| -1 | System busy | Retry |

**Key practices**:
- Concurrent requests with the same `code` → add a distributed lock (Redis `SETNX code`) so it is exchanged only once.
- The validity period of `session_key` is not fixed (it expires if the user is inactive for a long time); use `wx.checkSession` when needed to check it.
- **`unionid` is returned only after the same entity is bound on the Open Platform**. To connect multiple platforms, bind them on the Open Platform first.

---

## III. Self-managed Login State Design (Recommended Approach)

### 3.1 Table Schema

```sql
users (
  id            BIGINT PK AUTO_INCREMENT,
  openid        VARCHAR(64) UNIQUE NOT NULL,
  unionid       VARCHAR(64) NULL,
  nickname      VARCHAR(64) NULL,
  avatar        VARCHAR(512) NULL,
  phone         VARCHAR(20) NULL,
  status        TINYINT DEFAULT 1,      -- 1 active, 0 disabled, 2 account deletion in progress
  created_at    DATETIME,
  last_login_at DATETIME
)
```

### 3.2 Login API

```
POST /api/auth/login
body: { code, nickname?, avatar? }
resp: { token, expiresIn, user: { id, nickname, avatar, hasPhone } }
```

Backend flow:

1. Verify that code is non-empty and properly formatted.
2. Acquire the Redis lock `login:lock:{code}` to prevent concurrent requests.
3. Call `code2session`.
4. Look up `openid` in users; create a record if it does not exist.
5. Generate a token (a JWT or a random string stored in Redis).
6. Return the token + user information.

### 3.3 Token Options

| Option | Advantages | Disadvantages |
|---|---|---|
| JWT (stateless) | No server-side storage, easy to scale | Cannot be revoked proactively; requires a short lifetime + refresh |
| Random string + Redis | Can proactively kick users out and renew sessions | Depends on Redis |
| Hybrid (JWT + blocklist) | Combines the benefits of both | High complexity |

**Recommendation**: store a random string in Redis as a `token → userId` mapping, with a 7-day TTL and sliding renewal. This is simple and reliable.

```js
// Generate token
const token = crypto.randomBytes(32).toString('hex')
await redis.set(`token:${token}`, userId, 'EX', 7 * 24 * 3600)

// Verify
const userId = await redis.get(`token:${token}`)
if (!userId) throw new UnauthorizedError()
```

### 3.4 Client Wrapper

```js
// utils/auth.js
const TOKEN_KEY = 'token'

function getToken() { return wx.getStorageSync(TOKEN_KEY) || '' }
function setToken(t) { wx.setStorageSync(TOKEN_KEY, t) }
function clearToken() { wx.removeStorageSync(TOKEN_KEY) }

let loginPromise = null

function login() {
  if (loginPromise) return loginPromise
  loginPromise = new Promise((resolve, reject) => {
    wx.login({
      success: async ({ code }) => {
        try {
          const res = await rawRequest({
            url: '/api/auth/login',
            method: 'POST',
            data: { code }
          })
          setToken(res.token)
          getApp().globalData.user = res.user
          resolve(res.user)
        } catch (e) {
          reject(e)
        }
      },
      fail: reject
    })
  }).finally(() => { loginPromise = null })
  return loginPromise
}

// Ensure the user is logged in (silently)
async function ensureLogin() {
  if (getToken()) return getApp().globalData.user
  return login()
}

module.exports = { getToken, setToken, clearToken, login, ensureLogin }
```

**Key point**: `loginPromise` acts as a singleton to avoid multiple concurrent `wx.login` calls.

### 3.5 Check Whether the Login State Is Still Valid (Optional Optimization)

```js
wx.checkSession({
  success() { /* session_key has not expired */ },
  fail() { /* need to call wx.login again */ }
})
```

`checkSession` only checks `session_key`, not your token. **The validity of your own token is determined by the backend**; do not rely on `checkSession` to determine expiry.

---

## IV. Three Login Scenarios

### 4.1 Silent Login (Recommended)

Call `wx.login` when the Mini Program opens. It does not interrupt the user and lets you obtain openid → create a user → issue a token.

Suitable for: most scenarios. Users can browse first, and are asked to enter a phone number or nickname only when needed (placing an order, saving to favorites).

```js
// app.js
onLaunch() {
  // Asynchronous; do not block
  auth.login().catch(() => {})
}
```

### 4.2 Explicit Authorization Login

The concept of “authorized login” is no longer needed. What used to be called “authorized login” is now simply:
1. Silent login to obtain openid (invisible to the user)
2. Need a phone number → phone number component
3. Need an avatar or nickname → avatar and nickname filling capability

**There is no “get user information” step anymore**; stop using `wx.getUserProfile`.

### 4.3 Phone Number Login (When Real Identity Must Be Verified)

```xml
<button
  open-type="getPhoneNumber"
  bindgetphonenumber="onGetPhone"
  phone-number-no-quota-toast="{{ false }}"
>手机号快捷登录</button>
```

```js
async onGetPhone(e) {
  const { code, errno, errMsg } = e.detail
  if (errno === 1400001) {
    wx.showToast({ title: '登录服务繁忙，请稍后重试', icon: 'none' })  // Quota exhausted
    return
  }
  if (!code) return wx.showToast({ title: '已取消', icon: 'none' })

  // Send code to the backend; the backend calls phonenumber.getPhoneNumber
  const res = await request({ url: '/api/auth/phone', method: 'POST', data: { code } })
  // The backend returns user information + token
}
```

Backend:

```
POST https://api.weixin.qq.com/wxa/business/getuserphonenumber?access_token=ACCESS_TOKEN
body: { "code": "动态令牌" }
→ { "errcode": 0, "phone_info": { "phoneNumber": "138...", "purePhoneNumber": "138...", "countryCode": "86", "watermark": {...} } }
```

**Pricing and quotas**:
- 0.03 yuan per call; each account gets **1,000 free trial calls** (shared by the development, trial, and production versions).
- Free-of-charge entities: governments/non-profit organizations; public institutions in the government affairs and people's livelihood category; public medical institutions/academic education categories.
- When the quota is exhausted, the client receives `errno === 1400001`; you must implement your own fallback (show a notice or fall back to another login method).
- For details, see the official documentation: [Phone Number Quick Verification Component](https://developers.weixin.qq.com/miniprogram/dev/framework/open-ability/getPhoneNumber.html)

**The phone number component must not be used to**: coercively collect information in scenarios where it is not required for the business (this will be deemed a violation).

---

## V. Avatar and Nickname Filling Capabilities

```xml
<!-- Avatar -->
<button open-type="chooseAvatar" bindchooseavatar="onChooseAvatar">
  <image src="{{ avatarUrl || defaultAvatar }}" class="avatar" />
</button>

<!-- Nickname -->
<input type="nickname" value="{{ nickname }}" bindblur="onNicknameBlur" placeholder="请输入昵称" />
```

```js
onChooseAvatar(e) {
  // e.detail.avatarUrl is a temporary path; it must be uploaded to your own server
  wx.uploadFile({
    url: `${baseURL}/api/upload/avatar`,
    filePath: e.detail.avatarUrl,
    name: 'file',
    header: { Authorization: `Bearer ${getToken()}` },
    success: (res) => {
      const { url } = JSON.parse(res.data)
      this.setData({ avatarUrl: url })
    }
  })
},

onNicknameBlur(e) {
  const nickname = e.detail.value.trim()
  if (nickname) this.setData({ nickname })
}
```

Key points:
- `avatarUrl` is a **temporary path**; it becomes invalid after the page closes and must be uploaded.
- Nicknames may contain emoji and special characters; the backend should validate length and sensitive words (using `msgSecCheck`).
- On some Android devices, `bindinput` does not fire for the nickname input; use `bindblur` or `bindconfirm`.

---

## VI. Advanced Account System

### 6.1 Multi-platform Unification (Mini Program + Official Account + App)

1. Create and verify an account on the [WeChat Open Platform](https://open.weixin.qq.com) (300 yuan).
2. Bind the Mini Program, Official Account, and App to the same Open Platform account.
3. After that, `code2session` returns `unionid`.
4. Your users table uses `unionid` as the primary key or unique key, and stores `openid` in a child table by source.

```sql
user_identities (
  id, user_id, platform ENUM('mp','miniapp','app'), openid, created_at
  UNIQUE KEY (platform, openid)
)
```

### 6.2 Account Deletion (Mandatory for Compliance)

The Personal Information Protection Law requires an account deletion entry point.

```
我的 → 设置 → 注销账号
  → 展示注销后果说明
  → 二次确认（输入验证码/短信）
  → 提交注销申请 → 服务端标记 status=2 → 15 天冷静期 → 物理删除/匿名化
```

**Review checks for this**: the absence of an account deletion entry point is a common reason for rejection (especially in categories involving user-generated content).

### 6.3 Updating User Information

Users may change their avatar, nickname, or phone number. Provide entry points for:

- Avatar and nickname: Settings page → choose again
- Phone number: rebind (the new number goes through `getPhoneNumber` once)
- Unbind WeChat: do this with caution; it can leave users unable to recover their accounts

### 6.4 Bans and Risk Control

```
users.status: 1 正常 / 0 禁用 / 2 注销中
users.risk_level: 0 正常 / 1 观察 / 2 高风险
```

- Check status at login; for disabled users, return a specific code immediately, and have the client display a ban notice page.
- Content-publishing applications must integrate `msgSecCheck` (text) / `mediaCheckAsync` (images, audio, and video).

---

## VII. Session Security Essentials

| Risk | Protection |
|---|---|
| Token obtained by decompiling the client | Short-lived token + device fingerprint binding (optional) + secondary verification for sensitive operations |
| session_key leakage | Store only on the backend, encrypted at rest; never write it to logs |
| Code replay | Single-use + record used codes in Redis (5-minute TTL) |
| Unauthorized access to others' data | All APIs use userId from the token; **never trust a userId passed by the client** |
| Phone number credential stuffing | A phone number is not a password; login state is still based on openid |
| Man-in-the-middle | Site-wide HTTPS + certificate validation |

**Never**:
- Return `session_key` to the client
- Put AppSecret in Mini Program code
- Use `openid` directly as a token
- Trust a `userId` passed by the client

---

## VIII. Login Troubleshooting Table

| Symptom | Cause | Fix |
|---|---|---|
| `code2session` returns 40029 | Code expired or reused | Call `wx.login` again and add a lock to prevent concurrent requests |
| Returns 40163 | Code already used | Check for duplicate calls |
| Cannot obtain unionid | Open Platform account not bound | Bind applications under the same entity on the Open Platform |
| No response when tapping the phone number button | Not enterprise-verified / quota exhausted / category mismatch | Check errno, add quota, or switch approach |
| Cannot exchange the phone number code | Code is older than 5 minutes or has already been used | Exchange immediately; do not cache |
| Avatar not displayed after upload | Temporary path not uploaded / upload domain not configured | Upload to your own storage and configure the `uploadFile` domain |
| APIs still return 401 after login | Token not included / header capitalization / gateway filtering | Capture and inspect the request headers |
| Frequent logouts | Token TTL too short / Redis restart loses data | Increase TTL + enable persistence + use refresh tokens |
| Intermittent `wx.login` failure on Android | Network switching | Retry twice with exponential backoff |
