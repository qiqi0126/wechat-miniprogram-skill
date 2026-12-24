# 10 · Performance Optimization

## I. Where Performance Comes From: Three Metrics

| Metric | Meaning | Target |
|---|---|---|
| **Startup time** | From tap to the first screen becoming interactive | < 2s (what the experience rating looks at) |
| **Page transition** | From route navigation to the new page finishing rendering | < 300ms |
| **Rendering frame rate** | Smoothness of scrolling/animations | Stable 60fps, no dropped frames |

The Experience Rating (Audits) score is mainly determined by: startup time, rendering time, the number and payload size of `setData` calls, image dimensions, and network request duration.

---

## II. Startup Optimization (Highest Return)

### 2.1 Reduce the Code Package Size

| Approach | Benefit |
|---|---|
| Subpackages (keep only home page essentials in the main package) | Large |
| Host images on a CDN instead of locally | Large |
| Remove unused components/pages | Medium |
| Don't import the entire component library; import on demand | Medium |
| Compress images (tinypng) / use webp | Medium |
| Turn off sourcemap (when uploading) | Small |

```json
// Required in app.json
{
  "lazyCodeLoading": "requiredComponents"
}
```

On-demand injection ensures that at startup **only the code used by the current page is loaded**, which typically cuts startup time by 20–40%. This is the single item with the best cost/benefit ratio.

### 2.2 Subpackages and Pre-download

```json
{
  "subPackages": [
    { "root": "packageMine", "pages": ["pages/mine/index", "pages/setting/index"] },
    { "root": "packageOrder", "pages": ["pages/order/list", "pages/order/detail"] }
  ],
  "preloadRule": {
    "pages/index/index": { "network": "all", "packages": ["packageOrder"] }
  }
}
```

Strategies:
- Put the home page, tabBar pages, and core flows in the main package.
- Put low-frequency features (settings, agreements, campaign pages) in subpackages.
- Pre-download subpackages that users are highly likely to visit.

### 2.3 Parallel First-Screen Requests

```js
// ❌ Serial
const user = await getUser()
const config = await getConfig()
const list = await getList()

// ✅ Parallel
const [user, config, list] = await Promise.all([getUser(), getConfig(), getList()])
```

**But don't overdo it**: the first screen should request only data that is visually necessary; defer non-critical data.

### 2.4 Skeleton Screens

Render a skeleton before data arrives; perceived speed can improve by 30%+.

```xml
<view wx:if="{{ loading }}" class="skeleton">
  <view class="sk-line w60"></view>
  <view class="sk-line w80"></view>
  <view class="sk-block"></view>
</view>
<view wx:else>真实内容</view>
```

```css
.skeleton { padding: 24rpx; }
.sk-line, .sk-block {
  background: linear-gradient(90deg, #f2f2f2 25%, #e8e8e8 37%, #f2f2f2 63%);
  background-size: 400% 100%;
  animation: shimmer 1.4s ease infinite;
  border-radius: 8rpx;
}
.sk-line { height: 32rpx; margin-bottom: 20rpx; }
.sk-block { height: 300rpx; }
.w60 { width: 60%; }
.w80 { width: 80%; }
@keyframes shimmer {
  0% { background-position: 100% 50%; }
  100% { background-position: 0 50%; }
}
```

### 2.5 Slim Down onLaunch

```js
// ❌ Blocks startup
onLaunch() {
  const bigData = wx.getStorageSync('bigCache')     // Synchronously read a large object
  this.process(bigData)                              // Synchronous computation
  wx.request({ url: '/api/config' })                 // Starts without awaiting
}
```

Rules:
- In `onLaunch`, do only **necessary synchronous initialization** (such as `wx.cloud.init`).
- Leave data loading to the page's `onLoad`, and `await` it or defer it.
- Replace heavy use of `getStorageSync` with on-demand reads.

---

## III. Rendering Optimization

### 3.1 setData Is at the Core of Performance

```js
// ❌ Large object
this.setData({ list: hugeList })               // 500 items × 1KB = 500KB

// ✅ Incremental
this.setData({ [`list[${i}].status`]: 'done' })

// ❌ High frequency
onPageScroll(e) { this.setData({ top: e.scrollTop }) }   // Dozens of times per second

// ✅ Throttle + update only a boolean
onPageScroll: throttle(function (e) {
  const sticky = e.scrollTop > 100
  if (sticky !== this.data.sticky) this.setData({ sticky })
}, 100)
```

Rules:
- Data per `setData` call < 100KB (the 256KB limit throws an error).
- Fewer than 10 calls per second.
- Don't store data in `data` that is **only used for logic** (put it on `this.xxx`).
- Use path syntax to update lists; do not re-send the entire list.

### 3.2 Long Lists

| Approach | Applicable to |
|---|---|
| Paginated loading (20 items/page) | General; simplest |
| `recycle-view` (Skyline) | Very long lists |
| Virtual list (custom implementation) | When webview compatibility is required |
| `scroll-view` + render only the visible area | Medium complexity |

**Strictly avoid**: calling `setData` with 500+ items at once.

### 3.3 Images

```xml
<!-- Must specify dimensions + lazy-load + fallback -->
<image
  src="{{ item.cover }}"
  mode="aspectFill"
  lazy-load
  style="width: 100%; height: 320rpx;"
  binderror="onImgError"
/>
```

- Use CDN image processing parameters (such as `?imageView2/2/w/300`) to crop on demand.
- Use small images in lists (< 100KB); use large images on detail pages.
- No more than 3 images on the first screen.
- Use `lazy-load` for images in long lists.

### 3.4 Reduce Node Nesting Depth

```
❌ view > view > view > view > text (4 levels just for spacing)
✅ view > text (solve it with margin/padding)
```

The more nodes there are, the slower rendering is, especially in long lists.

### 3.5 Avoid Frequent Rendering Triggers

| Anti-pattern | Alternative |
|---|---|
| Calling setData with large amounts of data in `onPageScroll` | Throttle + change only necessary fields |
| Unconditionally re-fetching in `onShow` | Check whether the data is stale |
| Using `setInterval` to drive animations | Use CSS animation |
| Using setData for frame-by-frame animation | Use `wx.createAnimation` or CSS |

---

## IV. Memory Optimization

| Problem | Symptom | Solution |
|---|---|---|
| Images not released | Memory keeps growing after page transitions | Clear the `image` src in the page's `onUnload` |
| Timers not cleared | Still running after the page is destroyed | `clearInterval` in `onUnload` |
| Event listeners not unbound | Duplicate callbacks | `off` in `onUnload` |
| Long-list data accumulating | Memory spikes | Pagination + releasing old data promptly |
| Canvas not reused | Repeated creation causes leaks | Reuse the same canvas instance |
| InnerAudioContext not destroyed | Memory leak | Call `destroy()` when done |

```js
onUnload() {
  clearInterval(this.timer)
  this.timer = null
  bus.off('refresh', this.onRefresh)
  if (this.audio) { this.audio.destroy(); this.audio = null }
  if (this.watcher) { this.watcher.close(); this.watcher = null }
}
```

Monitor memory warnings:

```js
wx.onMemoryWarning((res) => {
  console.warn('内存告警', res.level)
  // Clear the image cache and release unnecessary data
})
```

---

## V. Network Optimization

| Approach | Benefit |
|---|---|
| API merging (fetch multiple pieces of data in one call) | Large |
| Caching (open the list's first screen instantly from cache, then refresh) | Large |
| HTTP cache headers (`Cache-Control`) | Medium |
| Image compression + CDN | Large |
| Fewer first-screen requests | Large |
| Prefetching (fetch in advance for pages the user may visit) | Medium |

```js
// Cache-first strategy
async getList() {
  const cache = getCache('home_list')
  if (cache) this.setData({ list: cache })       // Render the cached data first
  const fresh = await api.getList()              // Then refresh silently
  this.setData({ list: fresh })
  setCache('home_list', fresh, 5 * 60 * 1000)
}
```

---

## VI. Experience Rating (Audits)

Location: DevTools → Debugger → Audits → Run.

### 6.1 Scoring Dimensions

| Dimension | Checks |
|---|---|
| Performance | Startup time, first-screen time, number/payload size of setData calls, image size |
| Experience | Tappable area size, font size, contrast, scroll smoothness |
| Best practices | Whether on-demand injection is enabled, whether `console` calls exist, whether deprecated APIs are used, whether sitemap is configured |

### 6.2 Common Point Deductions and Fixes

| Deduction | Fix |
|---|---|
| First-screen time > 2s | Subpackages, skeleton screens, fewer first-screen requests |
| setData payload too large | Incremental updates |
| Images too large | Compress; crop via CDN |
| Tappable area < 44px | Add padding |
| Font too small | Body text ≥ 28rpx |
| Contrast too low | Text/background contrast ≥ 4.5:1 |
| `console.log` present | Remove in production builds |
| On-demand injection not enabled | `lazyCodeLoading` |
| Deprecated APIs used | Switch to the new API |

Target: **submit for review only after scoring 85 or above**; below 80 is easily judged an "experience issue".

---

## VII. Performance Profiling Tools

| Tool | Purpose |
|---|---|
| Debugger Performance panel | Frame-by-frame analysis and rendering time |
| Trace (`wx.getPerformance()`) | Custom marks |
| Remote debugging 2.0 | Real-device performance data |
| FPS panel | Frame rate monitoring |
| Memory panel | Memory usage trends |
| "Code Quality Analysis" panel | Static checks (unused components, oversized files) |

```js
// Custom performance marks
const perf = wx.getPerformance()
const observer = perf.createObserver((list) => {
  list.getEntries().forEach((entry) => {
    console.log(entry.name, entry.duration)
  })
})
observer.observe({ entryTypes: ['navigation', 'render', 'script'] })
```

---

## VIII. Optimization Priorities (Ranked by Return on Investment)

```
1. Enable lazyCodeLoading (1 line of config, large payoff)
2. Subpackages + images on a CDN (slim down the main package)
3. Incremental setData updates (changes coding habits)
4. First-screen skeleton (large perceived-performance payoff)
5. Parallel first-screen requests + fewer requests
6. Paginated long lists
7. Image compression and lazy loading
8. Slim down onLaunch
9. CSS animations instead of JS-driven animations
10. Memory leak cleanup
```

Once the first 4 items are done, the experience rating can usually reach 85+.

---

## IX. Post-Launch Performance Monitoring

| Data | Source |
|---|---|
| Startup time distribution | Mini Program admin console → Performance Monitoring |
| Page duration | Same as above |
| Slow requests | Backend APM / logs |
| Error rate | Operations center |
| User drop-off points | Event tracking + funnel analysis |

**Recommended in-house approach**: record a startup timestamp in `app.js`, report it when first-screen rendering completes, and analyze by version/device model/network.

```js
// app.js
const startTime = Date.now()
App({
  onLaunch() { this.globalData.startTime = startTime },
  onShow() {}
})

// Home page onReady
onReady() {
  const cost = Date.now() - getApp().globalData.startTime
  wx.reportPerformance(1001, cost)   // Must be configured in the admin console
}
```

---

## X. Performance Anti-Pattern Checklist

| Anti-pattern | Why it's bad |
|---|---|
| Putting all pages in the main package | Main package exceeds 2MB; startup is slow |
| Passing the entire list through `setData` | Both data transfer and rendering are slow |
| Unconditional requests in `onShow` | A request is sent every time the user switches back |
| Putting `video` / `canvas` in lists | Native component layering and performance issues |
| Using `setTimeout` for animation | Dropped frames |
| Global `onPageScroll` listener doing complex calculations | Blocks rendering |
| Loading all images at once | Data usage and memory explode |
| Synchronously reading a large cache in `onLaunch` | Blank first screen |
| Using `wx.getSystemInfoSync` for layout calculations | Slow and deprecated |
| Overly deep component nesting (> 10 levels) | Rendering time grows linearly |
