# 03 · Components Reference

## 1. Built-in Components Overview

### View Containers

| Component | Purpose | Key properties |
|---|---|---|
| `view` | All-purpose container, equivalent to div | `hover-class`, `hover-start-time` |
| `scroll-view` | Scrollable area | `scroll-x`, `scroll-y`, `enable-flex`, `refresher-enabled`, `enhanced` |
| `swiper` | Carousel | `indicator-dots`, `autoplay`, `interval`, `circular`, `vertical`, `current` |
| `swiper-item` | Carousel item | Can only be placed inside swiper |
| `movable-area` / `movable-view` | Draggable and scalable | `direction`, `x`, `y`, `scale`, `inertia` |
| `cover-view` / `cover-image` | Container overlaid on native components | Can only nest cover-view, cover-image, button |
| `match-media` | Media query container | `min-width`, `max-width`, `orientation` |
| `page-container` | Page container (half-screen popup) | `show`, `position`, `overlay`, `duration` |
| `root-portal` | Container mounted to the page root node | Solves native component layering issues |
| `share-element` | Shared element animation | `key`, `transform` |
| `grid-view` / `list-view` / `sticky-header` / `sticky-section` | Skyline-only | See Skyline documentation |

### Basic Content

| Component | Purpose | Key properties |
|---|---|---|
| `text` | Text (the only text container that supports `selectable`) | `selectable`, `user-select`, `space`, `decode` |
| `rich-text` | Rich text | `nodes` (HTML string or node array) |
| `icon` | Built-in icons | `type` (success/warn/info/…), `size`, `color` |
| `progress` | Progress bar | `percent`, `stroke-width`, `activeColor`, `active` |
| `image` | Image | `src`, `mode`, `lazy-load`, `binderror`, `bindload` |
| `video` | Video | `src`, `poster`, `controls`, `autoplay`, `enable-progress-gesture`, `danmu-list` |
| `canvas` | Canvas (legacy) | `canvas-id` |
| `canvas` (2D) | Canvas (recommended) | `type="2d"`, `id` |
| `web-view` | Embedded web page | `src`, `bindmessage`, `bindload` |
| `live-player` / `live-pusher` | Live streaming push/pull | Requires permission application |
| `map` | Map | `latitude`, `longitude`, `markers`, `polyline`, `include-points` |
| `camera` | Camera | `device-position`, `flash` |
| `ad` | Ads (Traffic Master) | `unit-id`, `ad-type`, `ad-theme` |
| `official-account` | Official Account follow component | `bindload` |
| `open-data` | Displays WeChat open data (now limited) | `type` (userAvatarUrl/userNickName, etc.) |

### Form

| Component | Purpose | Key properties |
|---|---|---|
| `button` | Button | `type`, `size`, `plain`, `disabled`, `loading`, `open-type` |
| `input` | Input box | `type`, `value`, `placeholder`, `maxlength`, `password`, `focus`, `confirm-type`, `adjust-position` |
| `textarea` | Multi-line input | `auto-height`, `maxlength`, `show-confirm-bar`, `disable-default-padding` |
| `checkbox` / `checkbox-group` | Multi-select | `value`, `checked`, `disabled` |
| `radio` / `radio-group` | Single-select | — |
| `switch` | Switch | `checked`, `type`, `color` |
| `slider` | Slider | `min`, `max`, `step`, `value`, `activeColor` |
| `picker` | Picker (normal/multi-column/time/date/region) | `mode`, `range`, `value`, `start`, `end` |
| `picker-view` / `picker-view-column` | Custom picker | — |
| `form` | Form container | `bindsubmit`, `bindreset`, `report-submit` |
| `label` | Associates with a form control | `for` |
| `editor` | Rich text editor | `bindinput`, `bindready`, `placeholder` |

### Navigation and Interaction

| Component | Purpose | Key properties |
|---|---|---|
| `navigator` | Page navigation | `url`, `open-type` (navigate/redirect/switchTab/reLaunch/navigateBack/exit) |
| `functional-page-navigator` | Jump to a plugin functional page | — |
| `action-sheet` (legacy) | Deprecated; use `wx.showActionSheet` | — |

### Open Capability Components

| Component | Purpose |
|---|---|
| `button open-type="contact"` | Open customer service session |
| `button open-type="share"` | Trigger sharing |
| `button open-type="getPhoneNumber"` | Get phone number (**billed**) |
| `button open-type="getRealtimePhoneNumber"` | Real-time phone number verification (**billed**) |
| `button open-type="chooseAvatar"` | Choose avatar |
| `button open-type="openSetting"` | Open authorization settings page |
| `button open-type="feedback"` | Feedback page |
| `button open-type="agreePrivacyAuthorization"` | Agree to privacy agreement |
| `button open-type="launchApp"` | Open an App (requires association) |
| `button open-type="getUserInfo"` | No longer returns real user info |
| `<input type="nickname">` | Nickname input (WeChat provides a nickname keyboard) |
| `ad-custom` | Custom ads (Traffic Master) |
| `store-home` / `store-product` | WeChat Store (transaction components) |

---

## 2. Deep Dive into Frequently Used Components

### 2.1 image mode

| mode | Behavior |
|---|---|
| `scaleToFill` | Stretches to fill, distorting the image (default) |
| `aspectFit` | Keeps aspect ratio and shows the whole image (letterboxing) — **commonly used for product images/avatars** |
| `aspectFill` | Keeps aspect ratio and fills the frame (crops) — **commonly used for cover images** |
| `widthFix` | Fixed width, height adapts automatically (the most common list image) |
| `heightFix` | Fixed height, width adapts automatically |

```xml
<image src="{{ url }}" mode="aspectFill" lazy-load binderror="onImgError" />
```

**You must handle `binderror`**: show a placeholder when an image fails to load; otherwise it is just blank.

`image` defaults to 320px wide and 240px tall; **without styles it will break your layout**, so always set `width: 100%; height: ...`.

### 2.2 Using scroll-view Correctly

```xml
<!-- Vertical scrolling: a height is required -->
<scroll-view scroll-y style="height: 100vh;" bindscrolltolower="loadMore" lower-threshold="100">
  <view wx:for="..." />
</scroll-view>

<!-- Horizontal scrolling: requires white-space: nowrap + inline-block children -->
<scroll-view scroll-x class="h-scroll">
  <view class="h-item" wx:for="{{ list }}" wx:key="id">...</view>
</scroll-view>
```

```css
.h-scroll { white-space: nowrap; }
.h-item { display: inline-block; width: 200rpx; }
```

Common mistakes:
- Forgot `scroll-y`
- The parent has no definite height (`height: 100%` but the parent has no height)
- Content overflows but does not scroll → check `enable-flex`

### 2.3 button Pitfalls

- A `::after` border is present by default; remove it with: `button::after { border: none; }`
- Defaults to `width: 100%` and `box-sizing: border-box`, so it fills the parent
- An `open-type` button may stop responding after one click; use `disabled` to control it
- Share buttons must have `open-type="share"`, and the page must implement `onShareAppMessage`

### 2.4 input Pitfalls

| Problem | Solution |
|---|---|
| Keyboard occlusion | `adjust-position="{{ false }}"` + manual `cursor-spacing`, or use `page-container` |
| `type="number"` still allows `e`/`-` | Filter in `bindinput` on the front end; the backend must validate |
| `bindinput` fires frequently when typing Chinese | Use `bindblur` or throttle |
| Password input | `password` + optionally `type="text"`; note that `password` and `type` conflict |
| Amount input with 2 decimal places | Regex filter `^\d*(\.\d{0,2})?` |

```js
onMoneyInput(e) {
  let v = e.detail.value
  v = v.replace(/[^\d.]/g, '').replace(/\.{2,}/g, '.').replace(/^\./, '0.')
  const [i, d] = v.split('.')
  if (d && d.length > 2) v = i + '.' + d.slice(0, 2)
  this.setData({ amount: v })
  return v  // Returning the new value overrides the input value (supported by some base libraries)
}
```

### 2.5 picker

```xml
<!-- Normal picker -->
<picker mode="selector" range="{{ options }}" range-key="label" value="{{ idx }}" bindchange="onPick">
  <view>{{ options[idx].label || '请选择' }}</view>
</picker>

<!-- Date -->
<picker mode="date" value="{{ date }}" start="2020-01-01" end="2030-12-31" bindchange="onDate">
  <view>{{ date }}</view>
</picker>

<!-- Region -->
<picker mode="region" bindchange="onRegion">
  <view>{{ region.join(' ') || '请选择地区' }}</view>
</picker>

<!-- Multi-column -->
<picker mode="multiSelector" range="{{ [a, b] }}" bindchange="onMulti" bindcolumnchange="onColumn">
</picker>
```

### 2.6 canvas 2D (Recommended Usage)

```xml
<canvas type="2d" id="poster" style="width: 750rpx; height: 1200rpx;"></canvas>
```

```js
async drawPoster() {
  const query = this.createSelectorQuery()
  query.select('#poster').fields({ node: true, size: true }).exec((res) => {
    const canvas = res[0].node
    const ctx = canvas.getContext('2d')
    const dpr = wx.getWindowInfo().pixelRatio
    canvas.width = res[0].width * dpr
    canvas.height = res[0].height * dpr
    ctx.scale(dpr, dpr)

    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, res[0].width, res[0].height)
    ctx.fillStyle = '#333'
    ctx.font = '16px sans-serif'
    ctx.fillText('标题', 20, 40)

    // Images must wait for onload
    const img = canvas.createImage()
    img.onload = () => {
      ctx.drawImage(img, 0, 0, 100, 100)
      this.savePoster(canvas)
    }
    img.src = 'https://.../logo.png'
  })
},

savePoster(canvas) {
  wx.canvasToTempFilePath({
    canvas,
    success: (r) => {
      wx.saveImageToPhotosAlbum({ filePath: r.tempFilePath })
    }
  })
}
```

**Note**: for 2D canvas, `canvasToTempFilePath` must be passed the `canvas` instance (not `canvasId`). The legacy version uses `canvas-id` + `wx.canvasToTempFilePath`.

### 2.7 web-view Limitations

- Can only be **full-screen**; it cannot be embedded in a local area (a legacy limitation; now supported in some scenarios).
- The page **cannot** contain other components (they will be covered).
- The domain must be a "business domain" and pass verification.
- Web pages cannot call Mini Program APIs; they can only send data one-way via `wx.miniProgram.postMessage` (and only at specific times).
- Payment, downloads, and file uploads in web pages are restricted.
- **Review note**: web-view must not host content that is "essentially another App"; it is easily rejected.

---

## 3. Custom Components

### 3.1 Minimal Structure

```
components/goods-card/
├── index.js
├── index.json    {"component": true}
├── index.wxml
└── index.wxss
```

```js
Component({
  options: {
    multipleSlots: true,        // Enable multiple slots
    styleIsolation: 'isolated'  // isolated | apply-shared | shared
  },

  properties: {
    // Shorthand
    title: String,
    // Full form
    goods: {
      type: Object,
      value: {},
      observer(newVal, oldVal) { /* Property change */ }
    },
    showPrice: { type: Boolean, value: true }
  },

  data: {
    innerState: 0
  },

  observers: {
    // Observe multiple fields; deep observation is supported
    'title, goods.id'(title, id) {
      this.setData({ label: `${title}-${id}` })
    }
  },

  lifetimes: {
    created() {},
    attached() {},
    ready() {},
    moved() {},
    detached() {}
  },

  pageLifetimes: {
    show() {},
    hide() {},
    resize(size) {}
  },

  methods: {
    onTap() {
      this.triggerEvent('select', { id: this.data.goods.id })
    }
  }
})
```

```xml
<view class="card" bindtap="onTap">
  <text>{{ title }}</text>
  <slot name="footer"></slot>
</view>
```

```json
// page json
{ "usingComponents": { "goods-card": "/components/goods-card/index" } }
```

```xml
<goods-card title="{{ item.title }}" goods="{{ item }}" bind:select="onSelect">
  <view slot="footer">底部</view>
</goods-card>
```

### 3.2 Four Ways Components Communicate

| Direction | Method |
|---|---|
| Parent → child (data) | `properties` |
| Parent → child (methods) | `this.selectComponent('#id').method()` |
| Child → parent | `triggerEvent('name', detail)` |
| Any level | EventBus / global state / `wx.$store` |

```js
// parent
this.selectComponent('#card').reset()
```

`selectComponent` requires the component to have a `class` or `id` selector, and you must wait until the component has finished rendering.

### 3.3 behaviors (Reusing Logic)

```js
// behaviors/pagination.js
module.exports = Behavior({
  data: { list: [], page: 1, hasMore: true, loading: false },
  methods: {
    async loadPage(fetcher) {
      if (this.data.loading || !this.data.hasMore) return
      this.setData({ loading: true })
      try {
        const res = await fetcher(this.data.page)
        this.setData({
          list: this.data.page === 1 ? res : this.data.list.concat(res),
          hasMore: res.length > 0,
          page: this.data.page + 1
        })
      } finally {
        this.setData({ loading: false })
      }
    }
  }
})

// in the component
Component({
  behaviors: [require('../../behaviors/pagination')]
})
```

Fields with the same name: the component itself > later behaviors > earlier ones (later entries in the array override earlier ones). All lifecycles are executed.

### 3.4 relations (Component Nesting Relationships)

```js
// parent component tabs
Component({
  relations: {
    './tab': {
      type: 'child',
      linked(target) {},
      unlinked(target) {}
    }
  }
})

// child component tab
Component({
  relations: {
    './tabs': { type: 'parent' }
  }
})
```

Used for strongly coupled parent-child components such as tabs, accordion, and form. Use `this.getRelationNodes('./tab')` to get child nodes.

### 3.5 externalClasses (External Styles)

```js
Component({
  externalClasses: ['custom-class', 'title-class']
})
```

```xml
<view class="wrap custom-class"></view>
```

```xml
<!-- External -->
<goods-card custom-class="my-card" />
```

Limitation: externalClasses can only pass class names, not multiple classes (some versions support space-separated names, but it is unreliable).

### 3.6 Component Style Isolation

| Value | Effect |
|---|---|
| `isolated` (default) | No influence either way |
| `apply-shared` | Page styles can affect the component; component styles cannot affect the page |
| `shared` | Two-way influence |

To make classes in the global `app.wxss` apply to a component: `styleIsolation: 'apply-shared'` or `addGlobalClass: true`.

### 3.7 Component Pitfalls

| Pitfall | Description |
|---|---|
| `properties` changed but the view does not update | Reference types (objects/arrays) must be assigned as a whole; internal fields cannot be mutated |
| Directly mutating `this.data.xxx` | Does not trigger rendering |
| Calling `selectComponent` immediately after `setData` in a component | Requires `wx.nextTick` or `setTimeout` |
| `slot` content does not show | A single slot works without enabling `multipleSlots` in json; named slots require it |
| `createSelectorQuery` inside a component returns nothing | Requires `.in(this)` |
| setData after the component is destroyed | Add `if (!this.data) return` or set a `this._destroyed` flag |

---

## 4. Choosing a Component Library

| Library | Features | Adoption cost |
|---|---|---|
| **WeUI** (`weui-wxss`) | Official style, pure styles, barely adds to the package size | Low (copy wxss) |
| **Vant Weapp** | Complete components, good docs, large community | Medium (npm + build, ~300KB+) |
| **TDesign** | Official Tencent, modern design, dark-mode friendly | Medium |
| **Lin UI** | Lightweight, good for small projects | Low |
| **ColorUI** | Pure CSS, strong visual impact | Low (large styles) |

**Recommendation**: use WeUI for utility apps; use Vant or TDesign for e-commerce/content apps; write your own if you are chasing the smallest possible package size.

Example of adding Vant:

```bash
npm i @vant/weapp -S --production
```

```json
// app.json or page json
{
  "usingComponents": {
    "van-button": "@vant/weapp/button/index",
    "van-cell": "@vant/weapp/cell/index"
  }
}
```

After building npm, the output is generated in `miniprogram_npm/`.

---

## 5. Skyline Rendering Engine (New)

`app.json`:

```json
{ "renderer": "skyline", "rendererOptions": { "skyline": { "defaultDisplayBlock": true } } }
```

Or at the page level, `"renderer": "skyline"`.

Pros: rendering performance closer to native; supports `grid-view`, `sticky-header`, shared element animations, and the gesture system.

Cost: **compatibility** — many component/style behaviors differ from webview, and most third-party component libraries do not support it. Users on older base library versions fall back.

Decision criterion: **only use it when you have strong performance requirements (long lists, complex animations) and the team can bear the adaptation cost**. Otherwise, don't touch it.

---

## 6. Accessibility (Checked by the Experience Score)

```xml
<view aria-role="button" aria-label="关闭弹窗" bindtap="close"></view>
<image aria-label="商品图片" alt="商品图片描述"></image>
```

- Tappable areas ≥ 44×44px.
- Icon buttons must have `aria-label`.
- Contrast ratio ≥ 4.5:1.
- Font size no smaller than 24rpx (about 12px).
