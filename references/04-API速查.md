# 04 · API 速查

> 只列**常用且容易记错**的部分。查具体参数用官方文档：https://developers.weixin.qq.com/miniprogram/dev/api/

## 一、调用约定（先看这节，能省一半 bug）

### 1.1 三种风格

```js
// 回调
wx.request({ url, success(res) {}, fail(err) {}, complete() {} })

// Promise（部分 API 已支持，但不统一，不建议依赖）
wx.request({ url }).then(...)   // ← 别用，行为不一致

// 同步（后缀 Sync，会阻塞）
const v = wx.getStorageSync('key')
```

**统一做法**：自己封装 Promise 版，页面里只用 `await`。

### 1.2 参数与错误

```js
wx.request({
  url: 'https://api.example.com/user',   // 必须 HTTPS 且在白名单
  method: 'GET',                          // GET/POST/PUT/DELETE/HEAD/OPTIONS
  data: { id: 1 },                        // GET 会转 query，POST 默认 JSON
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

失败分类：`request:fail timeout`、`request:fail url not in domain list`、`request:fail ssl handshake failed`、`request:fail -2:net::ERR_FAILED`。

### 1.3 能力检测

```js
if (wx.canIUse('getWindowInfo')) { /* ... */ }
if (wx.canIUse('button.open-type.chooseAvatar')) { /* ... */ }
```

老用户基础库版本低时，新 API 直接是 `undefined`，调用会报错。**关键 API 要降级。**

### 1.4 权限 scope

| scope | 对应能力 |
|---|---|
| `scope.userLocation` | 地理位置 |
| `scope.userFuzzyLocation` | 模糊位置 |
| `scope.werun` | 微信运动步数 |
| `scope.record` | 录音 |
| `scope.writePhotosAlbum` | 保存到相册 |
| `scope.camera` | 相机 |
| `scope.invoiceTitle` | 发票抬头 |
| `scope.invoice` | 发票 |
| `scope.userInfo` | 用户信息（已废弃真实信息） |

```js
// 查授权状态
wx.getSetting({
  success: ({ authSetting }) => {
    console.log(authSetting['scope.userLocation'])
  }
})

// 主动请求授权（通常由接口自动触发弹窗，不需要手动调）
wx.authorize({ scope: 'scope.userLocation', success() {}, fail() {} })

// 用户拒绝过，再调接口不会弹窗，需要引导去设置页
wx.openSetting({ success: ({ authSetting }) => {} })
```

**关键**：用户拒绝一次后，`wx.authorize` 不再弹窗，只返回 fail。必须用 `wx.showModal` 引导 → `wx.openSetting`。

### 1.5 频率限制

| 类别 | 限制 |
|---|---|
| 普通接口 | 一般无硬限制，但同一接口高频调用会被限流 |
| `wx.login` | 有频率限制，避免每次请求都调 |
| `wx.getSetting` / `wx.getLocation` | 有频率限制 |
| 服务端 `code2session` | 单 AppID 有 QPS 限制 |
| `subscribeMessage.send` | 单用户单模板有次数限制 |
| 内容安全 `msgSecCheck` | 有调用频率限制 |

超限通常返回 `errCode: 45009` 或 `-1`。**缓存 + 合并请求**是最有效的应对。

### 1.6 异步回调的 this

```js
// ❌
wx.request({ success(res) { this.setData({}) } })

// ✅
const that = this
wx.request({ success(res) { that.setData({}) } })

// ✅（推荐）
wx.request({ success: (res) => { this.setData({}) } })
```

---

## 二、基础

| API | 说明 |
|---|---|
| `wx.getWindowInfo()` | 窗口信息（**替代** `getSystemInfo` 的布局部分） |
| `wx.getDeviceInfo()` | 设备信息 |
| `wx.getAppBaseInfo()` | 微信版本、语言、主题 |
| `wx.getSystemSetting()` | 蓝牙/WiFi/定位是否开启 |
| `wx.getAppAuthorizeSetting()` | 相册/相机/麦克风/定位的系统级授权 |
| `wx.getSystemInfoSync()` | 旧 API，**已不推荐**，字段杂且含已废弃项 |
| `wx.getUpdateManager()` | 版本更新管理 |
| `wx.canIUse()` | 能力检测 |
| `wx.nextTick(fn)` | 下一次渲染后执行（setData 后取节点） |
| `wx.getLaunchOptionsSync()` | 启动参数（scene、query、path） |
| `wx.onAppShow/onAppHide` | 前后台切换 |
| `wx.onError/onUnhandledRejection` | 全局错误 |

### 启动参数（scene 值）

```js
const { scene, query, path, referrerInfo } = wx.getLaunchOptionsSync()
```

高频 scene：`1001` 发现栏小程序主入口、`1007` 单人聊天会话、`1008` 群聊会话、`1011` 扫描二维码、`1012` 长按图片识别、`1013` 手机相册选取二维码、`1047` 扫描小程序码、`1058` 下拉任务栏、`1089` 微信聊天主界面下拉、`1036` App 分享、`1014` 小程序模板消息。

做渠道统计时，用 `scene` + `query` 组合。分享卡片里带 `?from=xxx` 最可靠。

---

## 三、网络

| API | 说明 | 限制 |
|---|---|---|
| `wx.request` | HTTP 请求 | 域名白名单、HTTPS、并发上限 10 |
| `wx.uploadFile` | 上传文件 | 需 `uploadFile` 域名；`name` 是后端接收字段名 |
| `wx.downloadFile` | 下载文件 | 需 `downloadFile` 域名；单文件上限 200MB |
| `wx.connectSocket` | WebSocket | 需 `socket` 域名；同账号 socket 连接上限 |
| `SocketTask` | socket 实例 | 支持 `onOpen/onMessage/onClose/onError` |
| `wx.getNetworkType` | 网络类型 | — |
| `wx.onNetworkStatusChange` | 网络变化监听 | — |
| `wx.setBackgroundFetchToken` | 后台拉取（少见） | — |

### request 封装（完整版思路）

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
          // 登录态失效：重新登录后重放
          try {
            await ensureLogin()
            return resolve(await request(options))
          } catch (e) {
            return reject(e)
          }
        }
        if (res.statusCode >= 200 && res.statusCode < 300) {
          // 业务码判断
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

要点：401 重登 + 重放、业务码统一、错误统一 toast、支持静默。

---

## 四、存储

| API | 说明 |
|---|---|
| `wx.setStorage({key, data, success})` | 异步写 |
| `wx.setStorageSync(key, data)` | 同步写（**有大小限制，别存大对象**） |
| `wx.getStorage` / `getStorageSync` | 读 |
| `wx.removeStorage` / `removeStorageSync` | 删 |
| `wx.clearStorage` / `clearStorageSync` | 清空（危险） |
| `wx.getStorageInfo` / `getStorageInfoSync` | 用量信息 |

规则：
- 单 key 上限 **1MB**，总上限 **10MB**。
- 只能存可 JSON 序列化的数据，Date 会变字符串。
- **不要存敏感信息**（可被反编译读取），token 尽量短且可失效。
- 同步 API 在 `onLaunch` 里大量调用会拖慢启动。

带过期的封装：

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

## 五、文件系统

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

用户目录：`wx.env.USER_DATA_PATH`（如 `wxfile://usr`）。

临时文件：操作后返回的 `tempFilePath`（如选图、下载），**页面关闭后可能失效**，需要持久化要 `fs.saveFile` 或上传。

`wx.getFileInfo({ filePath })` 看大小；`wx.openDocument` 打开 pdf/doc/xls。

---

## 六、媒体

### 6.1 图片

| API | 说明 |
|---|---|
| `wx.chooseImage`（旧） | 选图，**改用 `chooseMedia`** |
| `wx.chooseMedia` | 选图/视频，统一入口，推荐 |
| `wx.previewImage` | 预览大图，`urls` 数组 + `current` |
| `wx.getImageInfo` | 获取图片宽高/方向（canvas 绘制前必调） |
| `wx.saveImageToPhotosAlbum` | 保存到相册，**需 `scope.writePhotosAlbum` 授权** |
| `wx.compressImage` | 压缩图片 |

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

### 6.2 音频

```js
// 背景音频（可跨页、锁屏控制）
const bgm = wx.getBackgroundAudioManager()
bgm.title = '标题'
bgm.src = 'https://.../a.mp3'
bgm.play()

// 短音频（音效）
const audio = wx.createInnerAudioContext()
audio.src = '/static/click.mp3'
audio.play()
audio.destroy()   // 不用了要销毁
```

**必须销毁** `InnerAudioContext`，否则内存泄漏、iOS 播不出声。

### 6.3 录音

```js
const rec = wx.getRecorderManager()
rec.start({ duration: 60000, format: 'mp3', sampleRate: 16000, numberOfChannels: 1 })
rec.onStop((res) => { res.tempFilePath })
```

需要 `scope.record`。**注意合规**：录音必须在用户明确操作后开始，静默录音违规。

### 6.4 视频

`<video>` 组件 + `wx.createVideoContext(id)`。全屏、播放速率、弹幕都通过 context 控制。

---

## 七、位置

| API | 说明 | 前置 |
|---|---|---|
| `wx.getLocation({type:'gcj02'})` | 获取经纬度 | `requiredPrivateInfos` + `permission` + 后台接口权限 |
| `wx.getFuzzyLocation` | 模糊位置（城市级） | 更易过审，**优先用** |
| `wx.chooseLocation` | 打开地图选点 | 需声明 |
| `wx.openLocation` | 打开地图查看 | 不需声明 |
| `wx.startLocationUpdate` | 持续定位 | 需声明 + 后台权限 |
| `wx.onLocationChange` | 监听位置变化 | 同上 |

**审核重点**：`getLocation` 属于敏感接口，后台「开发管理 → 接口设置」需单独申请并说明场景。未申请会直接报 `getLocation:fail the api need to be declared in the requiredPrivateInfos`。

能用模糊位置就用模糊位置。

---

## 八、设备

| API | 说明 |
|---|---|
| `wx.setClipboardData` / `getClipboardData` | 剪贴板（**get 是隐私接口，需声明**） |
| `wx.onNetworkStatusChange` | 网络状态 |
| `wx.getBatteryInfo` | 电量 |
| `wx.onAccelerometerChange` | 加速度计（摇一摇） |
| `wx.onCompassChange` | 罗盘 |
| `wx.onDeviceMotionChange` | 设备方向 |
| `wx.vibrateShort` / `vibrateLong` | 震动 |
| `wx.setKeepScreenOn` | 屏幕常亮 |
| `wx.setScreenBrightness` / `getScreenBrightness` | 屏幕亮度 |
| `wx.onUserCaptureScreen` | 监听用户截屏 |
| `wx.onMemoryWarning` | 内存告警 |
| `wx.openBluetoothAdapter` 等 | 蓝牙（BLE） |
| `wx.startWifi` 等 | Wi-Fi（需资质） |
| `wx.startHCE` / `NFC` | NFC（需资质） |
| `wx.startBeaconDiscovery` | iBeacon |
| `wx.addPhoneContact` | 添加通讯录（隐私接口） |
| `wx.makePhoneCall` | 拨打电话 |

---

## 九、界面交互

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
wx.enableAlertBeforeUnload({ message: '确定离开？' })   // 表单未保存提醒
wx.disableAlertBeforeUnload()
wx.onKeyboardHeightChange(({ height }) => {})
wx.hideKeyboard()
wx.setEnableDebug({ enableDebug: false })   // 关闭调试（正式版）
```

**`showToast` 与 `showLoading` 互斥**：showLoading 会关掉 toast，反之亦然，注意调用顺序。

`showModal` 的 `editable: true` 可以让用户输入（做简易输入弹窗）。

---

## 十、开放接口

### 10.1 登录

```js
wx.login({
  success: (res) => {
    // res.code，5 分钟有效，一次性
    // 发给后端 → 后端调 code2session 换 openid/session_key
  }
})
```

详见 `05-登录与用户体系.md`。

### 10.2 用户信息

| API | 状态 |
|---|---|
| `wx.getUserInfo` | ❌ 已不能获取真实昵称头像（返回灰色默认） |
| `wx.getUserProfile` | ❌ 2022-10-25 后回收，返回匿名信息 |
| `<button open-type="chooseAvatar">` | ✅ 获取头像（用户选择） |
| `<input type="nickname">` | ✅ 获取昵称（用户填写） |
| `wx.getUserInfo`（在 `open-type="getUserInfo"` 按钮里） | ❌ 同样是匿名 |

**正确做法**：让用户主动填写。头像用 `chooseAvatar`，昵称用 `type="nickname"` 输入框。

### 10.3 分享

```js
// 页面里
onShareAppMessage(res) {
  if (res.from === 'button') { /* 按钮触发 */ }
  return {
    title: '标题（不超过 40 字）',
    path: '/pages/index/index?id=1&from=share',
    imageUrl: 'https://.../share.png'   // 5:4，建议 500x400，< 128KB
  }
}
onShareTimeline() {
  return { title: '标题', query: 'id=1' }   // 分享到朋友圈
}
```

需要 `wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })` 才能开朋友圈分享（部分场景默认不支持）。

### 10.4 支付

```js
wx.requestPayment({
  timeStamp: '', nonceStr: '', package: 'prepay_id=xxx', signType: 'RSA', paySign: '',
  success() {}, fail() {}
})
```

详见 `08-微信支付.md`。

### 10.5 订阅消息

```js
wx.requestSubscribeMessage({
  tmplIds: ['模板ID1', '模板ID2'],   // 一次最多 3 个
  success(res) {
    // res['模板ID1'] === 'accept' | 'reject' | 'ban'
  }
})
```

**必须由用户点击触发**（不能自动调）。一次性订阅每次授权只能发一条。长期订阅仅限特定行业。

### 10.6 客服

```xml
<button open-type="contact" show-message-card="{{ true }}" session-from="page=detail">联系客服</button>
```

需在后台配置客服人员。

### 10.7 其他开放能力

| API | 说明 |
|---|---|
| `wx.openSetting` | 打开授权设置（必须由按钮触发） |
| `wx.getSetting` | 查授权 |
| `wx.navigateToMiniProgram` | 跳其他小程序（需在后台配置白名单） |
| `wx.exitMiniProgram` | 退出小程序 |
| `wx.openEmbeddedMiniProgram` | 半屏打开 |
| `wx.addCard` / `openCard` | 卡券 |
| `wx.getWeRunData` | 微信运动（隐私 + 授权） |
| `wx.getGroupEnterInfo` | 群信息 |
| `wx.shareFileMessage` | 分享文件 |
| `wx.chooseInvoiceTitle` / `chooseInvoice` | 发票 |
| `wx.openCustomerServiceChat` | 打开企业微信客服 |

---

## 十一、Canvas 与节点

```js
// 查询节点（页面）
this.createSelectorQuery()
  .select('#canvas')
  .fields({ node: true, size: true, rect: true })
  .exec((res) => {})

// 组件内
this.createSelectorQuery().in(this).select('.box').boundingClientRect().exec()

// 视口滚动（页面级）
wx.createSelectorQuery().selectViewport().scrollOffset().exec()

// canvas 2D
const canvas = res[0].node
const ctx = canvas.getContext('2d')

// 导出图片
wx.canvasToTempFilePath({ canvas, success(res) { res.tempFilePath } })
```

**canvas 绘制图片必须先 `wx.getImageInfo` 或 `canvas.createImage()` 等 onload**，跨域图片需 `downloadFile` 到本地再画（白名单域名）。

---

## 十二、性能与调试

| API | 说明 |
|---|---|
| `wx.reportEvent(id, data)` | 自定义事件上报（需在后台配事件） |
| `wx.reportAnalytics(eventName, data)` | 旧版自定义分析 |
| `wx.reportPerformance(id, value)` | 性能数据上报 |
| `wx.getPerformance()` | 性能对象，可测 `navigationStart`、`firstRender` |
| `wx.onMemoryWarning` | 内存告警，收到后应释放资源 |
| `wx.setEnableDebug` | 开/关调试 |
| `wx.getRealtimeLogManager()` | 实时日志（可在后台看） |
| `wx.getLogManager()` | 日志管理 |
| `wx.createWorker` | Worker |
| `wx.preloadAssets`（部分版本） | 预加载资源 |

实时日志用法：

```js
const logger = wx.getRealtimeLogManager()
logger.info('order', { id: 1 })
logger.error('pay fail', e)
```

后台「运维中心 → 实时日志」可查，**排查线上问题最有用**。

---

## 十三、未公开/慎用

以下接口存在但**不建议**用于生产（可能随时变化、审核风险）：

- `wx.getAccountInfoSync()` — 官方公开，可用（获取 envVersion、appId）
- `wx.getSystemInfoSync().benchmarkLevel` — 设备性能等级，可用但字段可能变
- `wx.$xxx`、`__wxConfig`、`WeixinJSBridge` — 内部实现，**禁用**
- `wx.serviceMarket.*` — 服务市场，需开通

---

## 十四、API 层高频坑

| 坑 | 说明 |
|---|---|
| `getUserInfo` 拿不到昵称 | 已回收，改用填写能力 |
| `chooseImage` 报废弃 | 改用 `chooseMedia` |
| `getLocation` 直接 fail | 没在 `requiredPrivateInfos` 声明 / 后台未申请 |
| 保存图片只成功一次 | 用户拒绝过相册权限，需 `openSetting` 引导 |
| `request` 偶发超时 | 默认超时 60s，业务层设 10–15s |
| `downloadFile` 域名没配 | 单独的白名单，容易漏 |
| `setStorageSync` 存大对象卡顿 | 单 key 1MB 上限，改造型或分片 |
| `showToast` 不显示 | 前一个 toast 未结束 / 被 showLoading 覆盖 |
| 订阅消息发不出去 | 用户没点授权 / 一次性模板已用完 / 模板被封 |
| `canvasToTempFilePath` 空白 | 绘制未完成就导出，需在绘制回调后调用 |
| 图片跨域绘制失败 | 域名不在 `downloadFile` 白名单 |
| `wx.login` code 用了两次 | code 一次性，并发请求会失效 |
