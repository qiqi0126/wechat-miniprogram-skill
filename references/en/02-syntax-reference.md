# 02 · Syntax Reference (WXML / WXSS / WXS / JS)

## 1. WXML

### 1.1 Data Binding

```xml
<!-- Text -->
<view>{{ message }}</view>
<view>{{ a + b }} {{ 1 > 2 ? 'yes' : 'no' }}</view>
<view>{{ name || '匿名' }}</view>

<!-- Properties: quotes are optional -->
<view id="{{ id }}" data-index="{{ index }}"></view>
<image src="{{ imgUrl }}"></image>

<!-- Boolean attribute: when the value is false, the attribute is not rendered -->
<checkbox checked="{{ false }}"></checkbox>

<!-- Objects/arrays can be bound directly -->
<view>{{ obj.key }}</view>
<view>{{ list[0].name }}</view>
```

**You cannot** use `{{}}` for: function calls (except WXS), `new`, `var`, complex expressions with regular-expression literals, or multiple statements. Only simple expressions are supported inside `{{}}`.

### 1.2 Conditional Rendering

```xml
<view wx:if="{{ length > 5 }}">A</view>
<view wx:elif="{{ length > 2 }}">B</view>
<view wx:else>C</view>

<!-- Difference between hidden and wx:if -->
<view hidden="{{ flag }}">切换 display，节点始终存在，适合频繁切换</view>
<view wx:if="{{ flag }}">销毁/重建节点，适合条件很少变</view>
```

`wx:if` has local rendering overhead, so use it with caution in list items; `hidden` does not destroy the node but still occupies memory.

### 1.3 List Rendering

```xml
<view wx:for="{{ list }}" wx:key="id">
  {{ index }} - {{ item.name }}
</view>

<!-- Custom variable names -->
<block wx:for="{{ list }}" wx:for-item="row" wx:for-index="i" wx:key="id">
  <view>{{ i }}: {{ row.name }}</view>
</block>

<!-- Use *this for key (when the array element itself is the unique value) -->
<view wx:for="{{ tags }}" wx:key="*this">{{ item }}</view>
```

**`wx:key` is required**: without it, node reuse gets scrambled when the list updates, form values land on the wrong items, and animations misalign. Its value is a **property name** (without `{{}}`) or `*this`.

`block` does not render as a real node; it is only a logical wrapper, suitable for wrapping loops/conditions.

### 1.4 Template

```xml
<!-- Definition -->
<template name="item">
  <view class="item">{{ title }}</view>
</template>

<!-- Usage -->
<template is="item" data="{{ title: 'hello' }}"></template>

<!-- Dynamic template name -->
<template is="{{ isBig ? 'big' : 'small' }}" data="{{ ...obj }}"></template>
```

Templates **cannot** access page data; they can only access the passed-in `data`. Suitable for reusing small snippets across pages (lighter than components).

### 1.5 References import / include

```xml
<!-- import: only imports templates; content brought in via include is not imported -->
<import src="../../../templates/item.wxml" />

<!-- include: copies in the entire file content (except template/wxs) -->
<include src="header.wxml" />
```

Paths must be relative; **absolute paths and npm package paths are not supported**.

### 1.6 Events

```xml
<!-- Bubbling events (bind / catch) -->
<view bindtap="onTap"></view>       <!-- bubbles -->
<view catchtap="onTap"></view>      <!-- stops bubbling -->

<!-- Non-bubbling events (mut-bind / capture-bind / capture-catch) -->
<view capture-bind:tap="onCapture"></view>
<view mut-bind:tap="onMut"></view>

<!-- Read data from the event object -->
<view data-id="{{ item.id }}" data-type="list" bindtap="onItemTap"></view>
```

```js
onItemTap(e) {
  const { id, type } = e.currentTarget.dataset  // data-* is read from the node it is written on
  const targetDataset = e.target.dataset         // the node that actually triggered the event
}
```

| Event | Description |
|---|---|
| `tap` | Click (most commonly used) |
| `longpress` | Long press 350ms |
| `touchstart/move/end/cancel` | Touch |
| `input` / `confirm` / `blur` / `focus` | Input box |
| `change` | picker / switch / slider / checkbox-group |
| `scroll` / `scrolltolower` / `scrolltoupper` | scroll-view |
| `submit` / `reset` | form |
| `getphonenumber` | button open-type=getPhoneNumber |
| `getuserinfo` | button open-type=getUserInfo (no longer provides real user info) |
| `agreeprivacyauthorization` | Privacy consent button |
| `chooseavatar` | button open-type=chooseAvatar |

**Event names are all lowercase; do not camelCase in the middle** (`bindTap` does not work in some scenarios; use `bindtap`).

### 1.7 Common Directives Summary

| Directive | Purpose |
|---|---|
| `wx:if` / `wx:elif` / `wx:else` | Conditional rendering |
| `wx:for` / `wx:for-item` / `wx:for-index` / `wx:key` | List rendering |
| `hidden` | Show/hide (display) |
| `data-*` | Pass data to events |
| Use `wx:for-item` to distinguish items when `wx:for` is nested | — |
| `model:value` (simple two-way binding) | Only supported by custom components and some native components; use with caution |

---

## 2. WXSS

### 2.1 rpx

- `750rpx` = screen width.
- iPhone6: `1rpx = 0.5px`; scales proportionally on larger screens.
- Should font sizes use `rpx` or `px`? **Font sizes in `rpx` get too large on very large screens**; in practice, font sizes often use `px` or `rpx` with an upper limit. Use `rpx` for layout.

### 2.2 Style Rules

```css
/* Supported selectors: .class, #id, element, element,element, ::after, ::before */
/* Not supported: *, attribute selectors [attr], descendant selectors in some cases; use !important with caution */

@import "common.wxss";   /* import (relative path) */

/* Global styles in app.wxss, page styles in page.wxss; components are isolated by default */
```

- **Component style isolation**: custom components default to `styleIsolation: "isolated"`; outside styles cannot get in, and inside styles cannot get out.
- To be affected by external classes: `styleIsolation: "apply-shared"` or `addGlobalClass: true` (legacy syntax).
- To expose internal nodes for external overrides: `externalClasses: ['custom-class']`.

### 2.3 Layout Essentials

- The default is `box-sizing: content-box` (same as web); resetting it globally to `border-box` is recommended.
- `scroll-view` must have a **definite height** (`height: 100vh`, or `flex: 1; height: 0` in a flex layout) in order to scroll.
- `fixed` elements get pushed up or misaligned when the iOS keyboard opens; for inputs, use `adjust-position` or `cursor-spacing`.
- Safe area adaptation:

```css
padding-bottom: env(safe-area-inset-bottom);
padding-bottom: constant(safe-area-inset-bottom); /* old iOS */
```

- A 1px border shows as 2px on some Android devices; use the `transform: scaleY(0.5)` approach or just accept it.

### 2.4 Animation

Prefer `transform` + `opacity` (uses compositor layers), and avoid `top/left/width/height` (triggers reflow).

```css
.fade { transition: opacity .2s ease; }
```

Mini Programs **support** CSS `@keyframes` and `animation`. `position: sticky` is not supported in some old versions; use `scroll-view` instead.

---

## 3. WXS (View-Layer Script)

Purpose: format values in WXML (dates, amounts, masking) so you don't have to create a pile of fields in JS just for display.

```xml
<!-- Inline -->
<wxs module="fmt">
  module.exports = {
    money: function(n) {
      return (n / 100).toFixed(2)
    },
    mask: function(s) {
      if (!s) return ''
      return s.slice(0, 3) + '****' + s.slice(7)
    }
  }
</wxs>

<view>{{ fmt.money(price) }}</view>
```

```xml
<!-- External: utils/format.wxs -->
<wxs src="../../utils/format.wxs" module="fmt" />
```

**WXS limitations**:
- Only ES5 syntax is available (no `let/const`, arrow functions, template literals, or `class`).
- Cannot call `wx.*` APIs.
- Can't use complex objects other than `new Date()`? Actually `getDate()` is available, but limited.
- Better performance than JS (runs in the view layer, no cross-thread overhead).

**When to use**: pure display formatting and conditional checks. **When not to use**: anything involving networking, storage, or complex logic.

---

## 4. JS Logic Layer

### 4.1 App

```js
App({
  globalData: {
    userInfo: null,
    systemInfo: null
  },

  onLaunch(options) {
    // Runs once globally, on cold start
    // ⚠️ Don't do time-consuming synchronous work here; it blocks the first screen
    this.initSystemInfo()
    this.checkUpdate()
  },

  onShow(options) {
    // Returning from background, or on every entry
  },

  onHide() {},
  onError(err) { /* Global error reporting */ },
  onUnhandledRejection(res) { /* Unhandled Promise rejection reporting */ },
  onPageNotFound(res) { /* Page does not exist; can redirect */ },

  initSystemInfo() {
    this.globalData.systemInfo = wx.getWindowInfo()
  },

  checkUpdate() {
    if (!wx.canIUse('getUpdateManager')) return
    const um = wx.getUpdateManager()
    um.onUpdateReady(() => {
      wx.showModal({
        title: '更新提示',
        content: '新版本已准备好，是否重启应用？',
        success: (r) => { if (r.confirm) um.applyUpdate() }
      })
    })
  }
})
```

**Things you must not do in `onLaunch`**: long synchronous computations, mass synchronous storage reads (`getStorageSync` is synchronous, and large data will stall), or serial network requests.

### 4.2 Page

```js
Page({
  data: {
    list: [],
    loading: false,
    page: 1,
    hasMore: true
  },

  // ---- Lifecycle ----
  onLoad(options) {
    // Receives route parameters options; fires only once
    this.setData({ id: options.id })
    this.fetchList()
  },
  onReady() {
    // First render complete; safe to operate on canvas / measure nodes
  },
  onShow() {
    // Fires every time the page is shown (including back navigation, returning to foreground)
  },
  onHide() {},
  onUnload() {
    // Page destroyed: clear timers, cancel subscriptions, close sockets
  },

  // ---- User actions ----
  onPullDownRefresh() {
    this.setData({ page: 1, hasMore: true })
    this.fetchList().finally(() => wx.stopPullDownRefresh())
  },
  onReachBottom() {
    if (this.data.loading || !this.data.hasMore) return
    this.setData({ page: this.data.page + 1 })
    this.fetchList()
  },
  onShareAppMessage() {
    return { title: '分享标题', path: '/pages/index/index?id=1', imageUrl: '' }
  },
  onShareTimeline() {
    return { title: '分享到朋友圈', query: 'id=1' }
  },
  onPageScroll(e) { /* High frequency; don't setData inside */ },

  // ---- Business logic ----
  async fetchList() {
    if (this.data.loading) return
    this.setData({ loading: true })
    try {
      const res = await api.getList({ page: this.data.page })
      const list = this.data.page === 1 ? res.list : this.data.list.concat(res.list)
      this.setData({ list, hasMore: res.list.length >= 10 })
    } catch (e) {
      // request wrapper already toasts
    } finally {
      this.setData({ loading: false })
    }
  }
})
```

### 4.3 Lifecycle Sequence

```
Mini Program startup
  App.onLaunch
    ↓
  Page.onLoad          (gets route parameters)
    ↓
  Page.onShow
    ↓
  Page.onReady         (first render complete; nodes can be measured)
    ↓
  ... interaction ...
    ↓
  Page.onHide          (navigating to another page / going to background)
    ↓ (when returning)
  Page.onShow
    ↓
  Page.onUnload        (leaving via navigateBack / redirectTo / switchTab)
```

- After `navigateTo`, the page does **not** get `onUnload`, only `onHide`. The page stack holds at most 10 levels.
- `switchTab` clears the non-tabBar page stack, but the tab pages themselves are not destroyed.
- `redirectTo` / `reLaunch` trigger `onUnload`.
- On cold start: `onLoad` → `onShow` → `onReady`; on hot start (returning from background) only `App.onShow` + `Page.onShow`.

### 4.4 Doing setData the Right Way

```js
// ✅ Update only the fields that changed
this.setData({ 'user.name': 'x' })

// ✅ A single array item
this.setData({ [`list[${i}].checked`]: true })

// ✅ Merge multiple small updates at once
this.setData({ a: 1, b: 2, 'c.d': 3 })

// ❌ Re-send the whole list
this.setData({ list: newList })  // Extremely slow with large data

// ❌ Mutate data directly (does not trigger rendering)
this.data.count++

// ❌ Put non-serializable things in setData
this.setData({ fn: () => {} })   // lost
```

Rules of thumb for data size:
- A single `setData` payload of **< 100KB** is preferable; > 256KB reports an error directly.
- For long lists of more than 50 items, consider pagination + a virtual list.
- Data used only for logic and not for rendering should **not** go in `data`; put it on `this.xxx`.

### 4.5 Routing and Page Stack

```js
wx.navigateTo({ url: '/pages/detail/index?id=1' })   // pushes onto the stack; max 10 levels
wx.redirectTo({ url: '/pages/login/index' })          // replaces the current page
wx.switchTab({ url: '/pages/mine/mine' })             // jumps to a tabBar page; parameters cannot be passed
wx.reLaunch({ url: '/pages/index/index' })            // closes all pages
wx.navigateBack({ delta: 1 })                          // go back

// Page stack
getCurrentPages()          // returns the page array; the last one is the current page
const pages = getCurrentPages()
const prev = pages[pages.length - 2]
prev.setData({ refresh: true })   // cross-page communication (common but fragile)
```

**Parameter passing rules**: URL parameters can only be strings; objects must be `encodeURIComponent(JSON.stringify(obj))`, and the length is limited (recommended < 2KB, otherwise use global variables or storage).

### 4.6 Modularity

```js
// utils/format.js
function money(n) { return (n / 100).toFixed(2) }
module.exports = { money }

// in a page
const { money } = require('../../utils/format')
```

- Use relative paths; the `@/` alias is **not supported** (in native Mini Programs).
- Circular references yield an empty object; be careful to split things up.
- ES Modules also work (`import/export`), but mixing them with CommonJS causes problems — use one consistently across the project.

### 4.7 Asynchronous Programming

```js
// Callback version
wx.request({ url, success: (res) => {}, fail: (err) => {}, complete: () => {} })

// After promisifying (recommended)
const res = await request({ url })
```

Native `wx.request` does not return a Promise (some versions have started to, but compatibility is unstable); wrap it yourself.

```js
function promisify(fn) {
  return (options = {}) => new Promise((resolve, reject) => {
    fn({ ...options, success: resolve, fail: reject })
  })
}
const login = promisify(wx.login)
```

### 4.8 Global State

| Approach | Description | Use case |
|---|---|---|
| `getApp().globalData` | Simplest | Small amounts of global data (user info, config) |
| `storage` sync/async | Persistence | Login token, user preferences |
| EventBus (self-built) | `on/emit` | Cross-page events (login success, refresh list) |
| State library (mobx-miniprogram) | Officially recommended solution | Complex shared state |

```js
// Simple EventBus
const bus = {}
function on(evt, fn) { (bus[evt] = bus[evt] || []).push(fn) }
function emit(evt, ...args) { (bus[evt] || []).forEach(fn => fn(...args)) }
function off(evt, fn) { bus[evt] = (bus[evt] || []).filter(f => f !== fn) }
module.exports = { on, emit, off }
```

**Remember to `off` in `onUnload`**; otherwise callbacks keep running after the page is destroyed, which easily causes setData on destroyed page.

---

## 5. JSON Configuration Syntax

- **No comments allowed** (it's not JSON5).
- No trailing commas.
- Strings must use double quotes.
- Booleans are lowercase `true/false`.

A mistake fails compilation outright: `JSON 解析错误`. Formatting with a tool or letting your editor validate is recommended.

---

## 6. Common Code Patterns

### 6.1 Debounce / Throttle

```js
// utils/throttle.js
function throttle(fn, wait = 500) {
  let last = 0
  return function (...args) {
    const now = Date.now()
    if (now - last < wait) return
    last = now
    return fn.apply(this, args)
  }
}

function debounce(fn, wait = 300) {
  let timer = null
  return function (...args) {
    clearTimeout(timer)
    timer = setTimeout(() => fn.apply(this, args), wait)
  }
}
```

In a page:

```js
onLoad() {
  this.onSearch = debounce(this.doSearch.bind(this), 300)
},
doSearch() { /* ... */ },
```

**Do not** store functions in `data`.

### 6.2 Node Queries

```js
// page
const query = this.createSelectorQuery()
query.select('#target').boundingClientRect()
query.selectViewport().scrollOffset()
query.exec((res) => {
  const rect = res[0]
  const scroll = res[1]
})

// inside a custom component, add .in(this)
const query = this.createSelectorQuery().in(this)
```

Query after `onReady`, otherwise the dimensions won't be available.

### 6.3 Scroll to Bottom / Sticky Header

```js
onPageScroll: throttle(function (e) {
  const top = e.scrollTop
  if ((top > 100) !== this.data.sticky) this.setData({ sticky: top > 100 })
}, 100)
```

`onPageScroll` fires at high frequency; **you must throttle it**, and only setData booleans.

### 6.4 Rich Text

```xml
<!-- Simple: rich-text; nodes accepts an HTML string or an array of nodes -->
<rich-text nodes="{{ html }}"></rich-text>

<!-- Complex: use a library like towxml to convert markdown/html into nodes -->
```

`rich-text` does not support event binding and does not support all tags; for rich text with complex interactions, use `web-view` or parse and render it yourself.

### 6.5 Long Lists

- Up to 100 items: plain `wx:for` is enough.
- Over 1000 items: `recycle-view` (Skyline), or implement a virtual list yourself, or load in pages.
- Never setData tens of thousands of items at once.

---

## 7. Syntax Pitfalls (Common)

| Pitfall | Description |
|---|---|
| Calling a function inside `{{}}` | Not supported; use WXS or precompute it |
| `wx:key` missing | List updates get scrambled |
| camelCase event names | `bindTap` doesn't work; `bindtap` is required |
| `dataset` is undefined | `data-` names are lowercased; for `data-userId` read `e.currentTarget.dataset.userid` |
| `\` in regular expressions in WXML | Must be escaped; better to put it in JS |
| Mixing `hidden` and `wx:if` | When both exist, `wx:if` takes precedence; the logic is error-prone |
| `scroll-view` with no height | Doesn't scroll |
| `textarea` layering breaks under `position:fixed` | Native component layering issue; use `cover-view` or restructure |
| `input` focus is hidden by the keyboard | Use `adjust-position` / `cursor-spacing` |
| Functions in template `data` | Only values can be passed |
| Using ES6 in WXS | Syntax error |
| Using `catchtap` on a parent to stop a child | Backwards: `catch` stops the element's own event from bubbling up to its parent |
