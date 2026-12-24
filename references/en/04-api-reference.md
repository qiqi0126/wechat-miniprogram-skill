# 04 · API Quick Reference

> Only covers the parts that are **commonly used and easy to get wrong**. For specific parameters, consult the official documentation: https://developers.weixin.qq.com/miniprogram/dev/api/

## 1. Calling Conventions (Read This Section First — It Saves Half Your Bugs)

### 1.1 Three Styles

```js
// Callback
wx.request({ url, success(res) {}, fail(err) {}, complete() {} })

// Promise (supported by some APIs, but inconsistent — not recommended to rely on)
wx.request({ url }).then(...)   // ← Don't use; behavior is inconsistent

// Synchronous (suffix Sync, blocks)
const v = wx.getStorageSync('key')
```

**Standard practice**: wrap a Promise version yourself and use only `await` in pages.

### 1.2 Parameters and Errors

```js
wx.request({
  url: 'https://api.example.com/user',   // Must be HTTPS and in the domain allowlist
  method: 'GET',                          // GET/POST/PUT/DELETE/HEAD/OPTIONS
  data: { id: 1 },                        // GET turns this into a query string; POST defaults to JSON
  header: { 'content-type': 'application/json' },
  timeout: 10000,
  success(res) {
    // res: { data, statusCode, header, cookies, errMsg }
    if (res.statusCode === 200) { /* ... */ }
  },
  fail(err) {
    // err: { errMsg: 'request:fail ...' }
  }
})
```

Failure categories: `request:fail timeout`, `request:fail url not in domain list`, `request:fail ssl handshake failed`, `request:fail -2:net::ERR_FAILED`.

### 1.3 Capability Detection

```js
if (wx.canIUse('getWindowInfo')) { /* ... */ }
if (wx.canIUse('button.open-type.chooseAvatar')) { /* ... */ }
```

On older users' devices with low base library versions, new APIs are simply `undefined` and calling them throws. **Key APIs need graceful degradation.**

### 1.4 Permission Scopes

| scope | Corresponding capability |
|---|---|
| `scope.userLocation` | Precise location |
| `scope.userFuzzyLocation` | Approximate location |
| `scope.werun` | WeRun step count |
| `scope.record` | Audio recording |
| `scope.writePhotosAlbum` | Save to photo album |
| `scope.camera` | Camera |
| `scope.invoiceTitle` | Invoice title |
| `scope.invoice` | Invoice |
| `scope.userInfo` | User information (real information no longer available) |

```js
// Check authorization status
wx.getSetting({
  success: ({ authSetting }) => {
    console.log(authSetting['scope.userLocation'])
  }
})

// Request authorization proactively (usually triggered automatically by the API; no manual call needed)
wx.authorize({ scope: 'scope.userLocation', success() {}, fail() {} })

// If the user has denied it, calling the API again shows no prompt; guide them to the settings page
wx.openSetting({ success: ({ authSetting }) => {} })
```

**Key point**: once the user denies a permission, `wx.authorize` no longer prompts and only returns fail. You must use `wx.showModal` to guide them → `wx.openSetting`.

### 1.5 Rate Limits

| Category | Limit |
|---|---|
| Regular APIs | Usually no hard limit, but high-frequency calls to the same API get throttled |
| `wx.login` | Has rate limits; avoid calling it on every request |
| `wx.getSetting` / `wx.getLocation` | Has rate limits |
| Backend `code2session` | QPS limit per AppID |
| `subscribeMessage.send` | Per-user, per-template send count limit |
| Content security `msgSecCheck` | Has call-rate limits |

Exceeding the limit usually returns `errCode: 45009` or `-1`. **Caching + request coalescing** is the most effective countermeasure.

### 1.6 `this` in Async Callbacks

```js
// ❌
wx.request({ success(res) { this.setData({}) } })

// ✅
const that = this
wx.request({ success(res) { that.setData({}) } })

// ✅ (Recommended)
wx.request({ success: (res) => { this.setData({}) } })
```

---

## 2. Basics

| API | Description |
|---|---|
| `wx.getWindowInfo()` | Window information (**replaces** the layout part of `getSystemInfo`) |
| `wx.getDeviceInfo()` | Device information |
| `wx.getAppBaseInfo()` | WeChat version, language, theme |
| `wx.getSystemSetting()` | Whether Bluetooth/WiFi/location are turned on |
| `wx.getAppAuthorizeSetting()` | System-level authorization for album/camera/microphone/location |
| `wx.getSystemInfoSync()` | Legacy API, **no longer recommended**; mixed fields including deprecated ones |
| `wx.getUpdateManager()` | Version update management |
| `wx.canIUse()` | Capability detection |
| `wx.nextTick(fn)` | Run after the next render (fetch nodes after setData) |
| `wx.getLaunchOptionsSync()` | Launch parameters (scene, query, path) |
| `wx.onAppShow/onAppHide` | Foreground/background switching |
| `wx.onError/onUnhandledRejection` | Global errors |

### Launch Parameters (scene Values)

```js
const { scene, query, path, referrerInfo } = wx.getLaunchOptionsSync()
```

Common scenes: `1001` Discover bar Mini Program main entry, `1007` one-on-one chat session, `1008` group chat session, `1011` scanning a QR code, `1012` long-pressing an image to recognize a code, `1013` selecting a QR code from the phone album, `1047` scanning a Mini Program code, `1058` pulling down the taskbar, `1089` pulling down from the WeChat chat main screen, `1036` App share, `1014` Mini Program template message.

For channel analytics, combine `scene` + `query`. Including `?from=xxx` in the share card is the most reliable.

---

## 3. Networking

| API | Description | Limit |
|---|---|---|
| `wx.request` | HTTP request | Domain allowlist, HTTPS, concurrency cap of 10 |
| `wx.uploadFile` | Upload a file | Requires an `uploadFile` domain; `name` is the field name the backend receives |
| `wx.downloadFile` | Download a file | Requires a `downloadFile` domain; 200MB per-file limit |
| `wx.connectSocket` | WebSocket | Requires a `socket` domain; socket connection limit per account |
| `SocketTask` | Socket instance | Supports `onOpen/onMessage/onClose/onError` |
| `wx.getNetworkType` | Network type | — |
| `wx.onNetworkStatusChange` | Network change listener | — |
| `wx.setBackgroundFetchToken` | Background fetch (rare) | — |

### request Wrapper (Full Approach)

```js
// utils/request.js
const { getEnv } = require('../config/env')
const { getToken, clearToken, login } = require('./auth')

let refreshing = null
const queue = []

function request(options) {
  const { baseURL } = getEnv()
  return new Promise((resolve, reject) => {
    wx.request({
      url: /^https?:\/\//.test(options.url) ? options.url : baseURL + options.url,
      method: options.method || 'GET',
      data: options.data,
      timeout: options.timeout || 15000,
      header: {
        'content-type': 'application/json',
        ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
        ...options.header
      },
      success: async (res) => {
        if (res.statusCode === 401) {
          // Login state expired: log in again and replay
          try {
            await ensureLogin()
            return resolve(await request(options))
          } catch (e) {
            return reject(e)
          }
        }
        if (res.statusCode >= 200 && res.statusCode < 300) {
          // Check business code
          if (res.data && res.data.code !== 0 && res.data.code !== undefined) {
            if (!options.silent) wx.showToast({ title: res.data.msg || '请求失败', icon: 'none' })
            return reject(res.data)
          }
          return resolve(res.data)
        }
        if (!options.silent) wx.showToast({ title: `服务异常(${res.statusCode})`, icon: 'none' })
        reject(res)
      },
      fail: (err) => {
        if (!options.silent) {
          wx.showToast({ title: '网络异常，请重试', icon: 'none' })
        }
        reject(err)
      }
    })
  })
}

async function ensureLogin() {
  if (refreshing) return refreshing
  refreshing = login().finally(() => { refreshing = null })
  return refreshing
}

module.exports = request
```

Key points: re-login and replay on 401, unified business-code handling, unified error toast, optional silent mode.

---

## 4. Storage

| API | Description |
|---|---|
| `wx.setStorage({key, data, success})` | Asynchronous write |
| `wx.setStorageSync(key, data)` | Synchronous write (**has size limits; don't store large objects**) |
| `wx.getStorage` / `getStorageSync` | Read |
| `wx.removeStorage` / `removeStorageSync` | Delete |
| `wx.clearStorage` / `clearStorageSync` | Clear all (dangerous) |
| `wx.getStorageInfo` / `getStorageInfoSync` | Usage information |

Rules:
- Per-key limit **1MB**, total limit **10MB**.
- Only JSON-serializable data can be stored; Date becomes a string.
- **Don't store sensitive information** (it can be read via decompilation); keep tokens short-lived and revocable.
- Heavy use of synchronous APIs in `onLaunch` slows down startup.

Wrapper with expiration:

```js
function setCache(key, data, ttl = 3600 * 1000) {
  wx.setStorageSync(key, { data, expire: Date.now() + ttl })
}
function getCache(key) {
  const v = wx.getStorageSync(key)
  if (!v) return null
  if (v.expire && v.expire < Date.now()) {
    wx.removeStorageSync(key)
    return null
  }
  return v.data
}
```

---

## 5. File System

```js
const fs = wx.getFileSystemManager()

fs.readFile({ filePath, encoding: 'utf8', success(res) { res.data } })
fs.writeFile({ filePath, data, encoding: 'utf8', success() {} })
fs.mkdir({ dirPath, recursive: true })
fs.access({ path, success() {} })
fs.unlink({ filePath })
fs.readdir({ dirPath, success(res) { res.files } })
fs.copyFile / fs.rename / fs.stat / fs.appendFile
```

User directory: `wx.env.USER_DATA_PATH` (e.g. `wxfile://usr`).

Temporary files: the `tempFilePath` returned by operations (e.g. image selection, downloads) **may become invalid after the page closes**; to persist them, use `fs.saveFile` or upload them.

`wx.getFileInfo({ filePath })` gets the size; `wx.openDocument` opens pdf/doc/xls files.

---

## 6. Media

### 6.1 Images

| API | Description |
|---|---|
| `wx.chooseImage` (legacy) | Choose images; **switch to `chooseMedia`** |
| `wx.chooseMedia` | Choose images/videos, unified entry point, recommended |
| `wx.previewImage` | Preview full-size images; `urls` array + `current` |
| `wx.getImageInfo` | Get image width/height/orientation (required before drawing on canvas) |
| `wx.saveImageToPhotosAlbum` | Save to album; **requires `scope.writePhotosAlbum` authorization** |
| `wx.compressImage` | Compress images |

```js
wx.chooseMedia({
  count: 9,
  mediaType: ['image', 'video'],
  sourceType: ['album', 'camera'],
  maxDuration: 60,
  sizeType: ['compressed'],
  success: (res) => {
    // res.tempFiles: [{ tempFilePath, size, duration, width, height, thumbTempFilePath }]
  }
})
```

### 6.2 Audio

```js
// Background audio (can cross pages, lock-screen controls)
const bgm = wx.getBackgroundAudioManager()
bgm.title = '标题'
bgm.src = 'https://.../a.mp3'
bgm.play()

// Short audio (sound effects)
const audio = wx.createInnerAudioContext()
audio.src = '/static/click.mp3'
audio.play()
audio.destroy()   // Destroy it when no longer needed
```

You **must destroy** `InnerAudioContext`; otherwise you get memory leaks and iOS fails to play audio.

### 6.3 Recording

```js
const rec = wx.getRecorderManager()
rec.start({ duration: 60000, format: 'mp3', sampleRate: 16000, numberOfChannels: 1 })
rec.onStop((res) => { res.tempFilePath })
```

Requires `scope.record`. **Watch for compliance**: recording must start after an explicit user action; silent recording is a violation.

### 6.4 Video

`<video>` component + `wx.createVideoContext(id)`. Fullscreen, playback rate, and danmaku are all controlled through the context.

---

## 7. Location

| API | Description | Prerequisite |
|---|---|---|
| `wx.getLocation({type:'gcj02'})` | Get latitude and longitude | `requiredPrivateInfos` + `permission` + backend API permission |
| `wx.getFuzzyLocation` | Approximate location (city level) | Easier to get approved; **prefer this** |
| `wx.chooseLocation` | Open the map to pick a point | Must be declared |
| `wx.openLocation` | Open the map to view | No declaration needed |
| `wx.startLocationUpdate` | Continuous location updates | Declaration + backend permission |
| `wx.onLocationChange` | Listen for location changes | Same as above |

**Review focus**: `getLocation` is a sensitive API; you must apply for it separately under "Development Management → API Settings" in the backend and explain the scenario. Without applying, it fails directly with `getLocation:fail the api need to be declared in the requiredPrivateInfos`.

Use fuzzy location whenever you can.

---

## 8. Device

| API | Description |
|---|---|
| `wx.setClipboardData` / `getClipboardData` | Clipboard (**get is a privacy API and must be declared**) |
| `wx.onNetworkStatusChange` | Network status |
| `wx.getBatteryInfo` | Battery level |
| `wx.onAccelerometerChange` | Accelerometer (shake) |
| `wx.onCompassChange` | Compass |
| `wx.onDeviceMotionChange` | Device motion |
| `wx.vibrateShort` / `vibrateLong` | Vibration |
| `wx.setKeepScreenOn` | Keep the screen on |
| `wx.setScreenBrightness` / `getScreenBrightness` | Screen brightness |
| `wx.onUserCaptureScreen` | Listen for user screenshots |
| `wx.onMemoryWarning` | Memory warning |
| `wx.openBluetoothAdapter` etc. | Bluetooth (BLE) |
| `wx.startWifi` etc. | Wi-Fi (requires qualification) |
| `wx.startHCE` / `NFC` | NFC (requires qualification) |
| `wx.startBeaconDiscovery` | iBeacon |
| `wx.addPhoneContact` | Add a contact (privacy API) |
| `wx.makePhoneCall` | Make a phone call |

---

## 9. UI Interactions

```js
wx.showToast({ title: '成功', icon: 'success', duration: 2000, mask: true })
wx.showLoading({ title: '加载中', mask: true })
wx.hideLoading()
wx.showModal({ title: '提示', content: '确定删除？', confirmText: '删除', confirmColor: '#f00', success(res) { res.confirm } })
wx.showActionSheet({ itemList: ['A', 'B'], success(res) { res.tapIndex } })
wx.showNavigationBarLoading()
wx.hideNavigationBarLoading()
wx.setNavigationBarTitle({ title: '标题' })
wx.setNavigationBarColor({ frontColor: '#ffffff', backgroundColor: '#000000' })
wx.setTabBarBadge({ index: 0, text: '3' })
wx.removeTabBarBadge({ index: 0 })
wx.showTabBarRedDot({ index: 0 })
wx.setBackgroundColor({ backgroundColor: '#fff' })
wx.pageScrollTo({ scrollTop: 0, duration: 300 })
wx.startPullDownRefresh() / wx.stopPullDownRefresh()
wx.enableAlertBeforeUnload({ message: '确定离开？' })   // Unsaved-form reminder
wx.disableAlertBeforeUnload()
wx.onKeyboardHeightChange(({ height }) => {})
wx.hideKeyboard()
wx.setEnableDebug({ enableDebug: false })   // Turn off debugging (production)
```

**`showToast` and `showLoading` are mutually exclusive**: showLoading closes the toast and vice versa, so mind the call order.

`showModal` with `editable: true` lets the user type (good for simple input dialogs).

---

## 10. Open Interfaces

### 10.1 Login

```js
wx.login({
  success: (res) => {
    // res.code, valid for 5 minutes, single use
    // Send to backend → backend calls code2session to exchange for openid/session_key
  }
})
```

See `05-login-and-user-system.md` for details.

### 10.2 User Information

| API | Status |
|---|---|
| `wx.getUserInfo` | ❌ No longer returns real nickname/avatar (returns gray defaults) |
| `wx.getUserProfile` | ❌ Withdrawn after 2022-10-25; returns anonymous information |
| `<button open-type="chooseAvatar">` | ✅ Get avatar (user-selected) |
| `<input type="nickname">` | ✅ Get nickname (user-entered) |
| `wx.getUserInfo` (inside an `open-type="getUserInfo"` button) | ❌ Also anonymous |

**Correct approach**: have users fill it in themselves. Use `chooseAvatar` for the avatar and an `<input type="nickname">` for the nickname.

### 10.3 Sharing

```js
// In the page
onShareAppMessage(res) {
  if (res.from === 'button') { /* Triggered by button */ }
  return {
    title: '标题（不超过 40 字）',
    path: '/pages/index/index?id=1&from=share',
    imageUrl: 'https://.../share.png'   // 5:4, 500x400 recommended, < 128KB
  }
}
onShareTimeline() {
  return { title: '标题', query: 'id=1' }   // Share to Moments
}
```

You need `wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })` to enable Moments sharing (unsupported by default in some scenarios).

### 10.4 Payment

```js
wx.requestPayment({
  timeStamp: '', nonceStr: '', package: 'prepay_id=xxx', signType: 'RSA', paySign: '',
  success() {}, fail() {}
})
```

See `08-wechat-pay.md` for details.

### 10.5 Subscription Messages

```js
wx.requestSubscribeMessage({
  tmplIds: ['模板ID1', '模板ID2'],   // Up to 3 at a time
  success(res) {
    // res['模板ID1'] === 'accept' | 'reject' | 'ban'
  }
})
```

**Must be triggered by a user tap** (cannot be called automatically). One-time subscriptions allow only one message per authorization. Long-term subscriptions are limited to specific industries.

### 10.6 Customer Service

```xml
<button open-type="contact" show-message-card="{{ true }}" session-from="page=detail">联系客服</button>
```

Configure customer service staff in the backend.

### 10.7 Other Open Capabilities

| API | Description |
|---|---|
| `wx.openSetting` | Open authorization settings (must be triggered by a button) |
| `wx.getSetting` | Check authorization |
| `wx.navigateToMiniProgram` | Jump to another Mini Program (must configure an allowlist in the backend) |
| `wx.exitMiniProgram` | Exit the Mini Program |
| `wx.openEmbeddedMiniProgram` | Open in half-screen |
| `wx.addCard` / `openCard` | Cards and coupons |
| `wx.getWeRunData` | WeRun (privacy + authorization) |
| `wx.getGroupEnterInfo` | Group information |
| `wx.shareFileMessage` | Share a file |
| `wx.chooseInvoiceTitle` / `chooseInvoice` | Invoices |
| `wx.openCustomerServiceChat` | Open WeCom customer service |

---

## 11. Canvas and Nodes

```js
// Query nodes (page)
this.createSelectorQuery()
  .select('#canvas')
  .fields({ node: true, size: true, rect: true })
  .exec((res) => {})

// Inside a component
this.createSelectorQuery().in(this).select('.box').boundingClientRect().exec()

// Viewport scroll (page level)
wx.createSelectorQuery().selectViewport().scrollOffset().exec()

// canvas 2D
const canvas = res[0].node
const ctx = canvas.getContext('2d')

// Export image
wx.canvasToTempFilePath({ canvas, success(res) { res.tempFilePath } })
```

**To draw images on canvas you must first call `wx.getImageInfo` or wait for `canvas.createImage()`'s onload**; for cross-origin images, use `downloadFile` to fetch them locally and then draw (allowlisted domains).

---

## 12. Performance and Debugging

| API | Description |
|---|---|
| `wx.reportEvent(id, data)` | Custom event reporting (events must be configured in the backend) |
| `wx.reportAnalytics(eventName, data)` | Legacy custom analytics |
| `wx.reportPerformance(id, value)` | Performance data reporting |
| `wx.getPerformance()` | Performance object; can measure `navigationStart`, `firstRender` |
| `wx.onMemoryWarning` | Memory warning; release resources when received |
| `wx.setEnableDebug` | Turn debugging on/off |
| `wx.getRealtimeLogManager()` | Real-time logs (viewable in the backend) |
| `wx.getLogManager()` | Log management |
| `wx.createWorker` | Worker |
| `wx.preloadAssets` (some versions) | Preload assets |

Real-time log usage:

```js
const logger = wx.getRealtimeLogManager()
logger.info('order', { id: 1 })
logger.error('pay fail', e)
```

View them in the backend under "Operations Center → Real-time Logs"; **the most useful tool for diagnosing production issues**.

---

## 13. Undisclosed / Use with Caution

The following interfaces exist but are **not recommended** for production (they may change at any time and carry review risk):

- `wx.getAccountInfoSync()` — officially public and usable (gets envVersion, appId)
- `wx.getSystemInfoSync().benchmarkLevel` — device performance tier; usable but the field may change
- `wx.$xxx`, `__wxConfig`, `WeixinJSBridge` — internal implementation, **do not use**
- `wx.serviceMarket.*` — Service Market; requires activation

---

## 14. High-Frequency API Pitfalls

| Pitfall | Explanation |
|---|---|
| `getUserInfo` can't get the nickname | Withdrawn; switch to the fill-in capabilities |
| `chooseImage` reports deprecated | Switch to `chooseMedia` |
| `getLocation` fails immediately | Not declared in `requiredPrivateInfos` / not applied for in the backend |
| Saving an image succeeds only once | The user denied album permission; guide them with `openSetting` |
| `request` times out occasionally | Default timeout is 60s; set 10–15s at the business layer |
| `downloadFile` domain not configured | It's a separate allowlist and easily missed |
| `setStorageSync` lags on large objects | 1MB per-key limit; restructure the data or shard it |
| `showToast` doesn't display | The previous toast hasn't finished / it's covered by showLoading |
| Subscription messages won't send | User didn't tap to authorize / one-time template used up / template banned |
| `canvasToTempFilePath` returns blank | Exporting before drawing finishes; call it after the draw callback |
| Cross-origin image drawing fails | The domain isn't in the `downloadFile` allowlist |
| `wx.login` code used twice | code is single-use; concurrent requests invalidate it |
