# 01 · Project and Configuration

## I. Directory Structure (standard layout)

```
my-mp/
├── app.js                      # Mini Program entry; global logic and global data
├── app.json                    # Global config (pages, window, tabBar, subpackages…)
├── app.wxss                    # Global styles
├── project.config.json         # DevTools config (commit to the repository)
├── project.private.config.json # Personal config (.gitignore, optional)
├── sitemap.json                # WeChat index config
├── theme.json                  # Dark mode / theme (optional)
├── ext.json                    # Custom config for third-party platforms (optional, usually not committed)
├── config/
│   ├── env.js                  # Multi-environment config
│   └── constants.js            # Business constants
├── utils/
│   ├── request.js              # Request wrapper
│   ├── auth.js                 # Login state
│   ├── storage.js              # Cache with expiry
│   ├── format.js               # Time/amount/text formatting
│   └── throttle.js             # Debounce and throttle
├── services/                   # API layer, split by domain
│   ├── user.js
│   └── order.js
├── components/                 # Custom components
│   ├── empty/
│   ├── nav-bar/
│   └── goods-card/
├── pages/                      # Main-package pages
│   ├── index/
│   │   ├── index.js
│   │   ├── index.json
│   │   ├── index.wxml
│   │   └── index.wxss
│   └── mine/
├── packageA/                   # Subpackage A
│   └── pages/detail/
├── static/                     # Local static assets (keep minimal; use a CDN)
│   ├── images/
│   └── icons/
├── workers/                    # Worker (optional)
├── typings/                    # TS types (optional)
└── node_modules/               # npm dependencies (take effect after Build npm)
```

**Convention**: one directory per page, with the four files sharing the same name; subpackage pages go under `packageX/`, with the same internal structure as the main package.

---

## II. app.json Field-by-Field Reference

```json
{
  "pages": [
    "pages/index/index",
    "pages/mine/mine"
  ],
  "entryPagePath": "pages/index/index",
  "window": {
    "navigationBarBackgroundColor": "#ffffff",
    "navigationBarTitleText": "标题",
    "navigationBarTextStyle": "black",
    "backgroundColor": "#f5f5f5",
    "backgroundTextStyle": "dark",
    "enablePullDownRefresh": false,
    "onReachBottomDistance": 50,
    "pageOrientation": "portrait"
  },
  "tabBar": {
    "color": "#999999",
    "selectedColor": "#07c160",
    "backgroundColor": "#ffffff",
    "borderStyle": "black",
    "list": [
      {
        "pagePath": "pages/index/index",
        "text": "首页",
        "iconPath": "static/icons/home.png",
        "selectedIconPath": "static/icons/home-active.png"
      },
      {
        "pagePath": "pages/mine/mine",
        "text": "我的",
        "iconPath": "static/icons/mine.png",
        "selectedIconPath": "static/icons/mine-active.png"
      }
    ]
  },
  "usingComponents": {},
  "subPackages": [],
  "preloadRule": {},
  "requiredPrivateInfos": [],
  "permission": {},
  "sitemapLocation": "sitemap.json",
  "style": "v2",
  "lazyCodeLoading": "requiredComponents",
  "debug": false,
  "networkTimeout": {
    "request": 10000,
    "downloadFile": 10000
  },
  "resizable": false,
  "renderer": "webview"
}
```

### Key Field Notes

| Field | Notes |
|---|---|
| `pages` | The first item is the home page (unless specified via `entryPagePath`). Paths have no extension and no `./` |
| `window` | Global window appearance; the page-level `page.json` can override |
| `tabBar` | 2–5 items; `iconPath` must be a local image, **network images are not supported**; 81×81 png recommended |
| `subPackages` | Subpackages, see below |
| `preloadRule` | Subpackage pre-download, see below |
| `requiredPrivateInfos` | Privacy API declarations: `getLocation`, `chooseLocation`, `chooseAddress`, `choosePoi`, `onLocationChange`, `startLocationUpdate`, etc. |
| `permission` | E.g. `{"scope.userLocation":{"desc":"用于展示附近门店"}}`; if omitted, the popup fails |
| `style` | `"v2"` enables the new component styles; a must for new projects |
| `lazyCodeLoading` | `"requiredComponents"` injects code on demand; **must enable**, significantly reduces startup time |
| `renderer` | `"webview"` (default) or `"skyline"` (new rendering engine, good performance but poor compatibility) |
| `functionalPages` | Functional pages (rarely needed) |
| `plugins` | Plugin references |
| `debug` | Enable during development, off in production |

### tabBar Details

- Icons: `81×81` (a 3x asset at `81px` displayed at `27px`), size < 40KB, png.
- Text length: no more than 4 Chinese characters, otherwise it gets truncated.
- Navigating between tabBar pages must use `wx.switchTab`; using `navigateTo` will fail.
- To customize the tabBar (e.g., a raised center button) → use a `custom-tab-bar/` directory + `"tabBar": {"custom": true}` in `app.json`.

Custom tabBar key points:

```
custom-tab-bar/
├── index.js
├── index.json  {"component": true}
├── index.wxml
└── index.wxss
```

After switching, sync the selected state manually: in each tab page's `onShow`, call `this.getTabBar().setData({selected: i})`.

### Subpackage Configuration

```json
{
  "subPackages": [
    {
      "root": "packageA",
      "name": "detail",
      "pages": ["pages/detail/index", "pages/comment/index"],
      "independent": false
    },
    {
      "root": "packageB",
      "name": "activity",
      "pages": ["pages/lottery/index"],
      "independent": true
    }
  ]
}
```

| Concept | Rule |
|---|---|
| Main package | Loaded at startup, **≤ 2MB** |
| Single subpackage | ≤ 2MB |
| Total package (main + all subpackages) | ≤ 30MB |
| Subpackage page path | `packageA/pages/detail/index`; do not write `/` after `root` |
| Relative references within a subpackage | Resolved from the subpackage root, e.g. `../../components/x` |
| Independent subpackage | `independent: true`, does not depend on the main package; **cannot** use the main package's `app.wxss`/global components/`getApp()` |
| Subpackage async loading | `require.async()` to load across subpackages (base library 2.17.3+) |

### Subpackage Pre-download

```json
{
  "preloadRule": {
    "pages/index/index": {
      "network": "all",
      "packages": ["packageA"]
    },
    "packageA/pages/detail/index": {
      "network": "wifi",
      "packages": ["packageB"]
    }
  }
}
```

`network`: `all` | `wifi`. When the same subpackage matches multiple rules, the first one entered wins; the total pre-download volume is limited (about 2MB quota).

### tabBar and Subpackage Pitfalls

- Subpackage pages **cannot** be tabBar pages.
- In an independent subpackage, `wx.getApp()` cannot get the main package instance.
- Images/styles inside a subpackage must be self-contained; it does not inherit the main package's `app.wxss` (independent subpackages).

---

## III. page.json (Page Configuration)

Most `window` fields can be overridden, plus:

```json
{
  "navigationBarTitleText": "商品详情",
  "navigationStyle": "custom",
  "usingComponents": {
    "goods-card": "/components/goods-card/index"
  },
  "disableScroll": true,
  "enablePullDownRefresh": true,
  "backgroundTextStyle": "dark",
  "onReachBottomDistance": 100,
  "pageOrientation": "auto",
  "renderingMode": "seperated"
}
```

| Field | Purpose |
|---|---|
| `navigationStyle: "custom"` | Custom navigation bar (full-screen immersive); you must handle the status bar height and capsule avoidance yourself |
| `disableScroll` | Disable page scrolling; use `scroll-view` instead |
| `enablePullDownRefresh` | Enable pull-to-refresh, together with `onPullDownRefresh` + `wx.stopPullDownRefresh()` |
| `renderingMode: "seperated"` | Separate rendering, suitable for long-list optimization |

### Required Calculations for a Custom Navigation Bar

```js
const sys = wx.getWindowInfo()            // screen info
const menu = wx.getMenuButtonBoundingClientRect()  // capsule button info
const statusBarHeight = sys.statusBarHeight
// navigation bar content height = capsule height + (capsule top - status bar height) * 2
const navBarHeight = menu.height + (menu.top - statusBarHeight) * 2
// space left of the capsule for the title
const capsuleRightGap = sys.windowWidth - menu.left
```

Store this result globally or in `app.globalData` and reuse it in every custom navigation page.

---

## IV. project.config.json

```json
{
  "description": "项目配置",
  "appid": "wx1234567890abcdef",
  "projectname": "my-mp",
  "compileType": "miniprogram",
  "libVersion": "3.5.0",
  "setting": {
    "urlCheck": true,
    "es6": true,
    "enhance": true,
    "postcss": true,
    "minified": true,
    "minifyWXSS": true,
    "minifyWXML": true,
    "autoAudits": false,
    "uglifyFileName": false,
    "checkInvalidKey": true,
    "checkSiteMap": true,
    "uploadWithSourceMap": true,
    "compileHotReLoad": true,
    "lazyloadPlaceholderEnable": false,
    "useMultiFrameRuntime": true,
    "useApiHook": true,
    "useApiHostProcess": true,
    "showShadowRootInWxmlPanel": true,
    "useIsolateContext": true,
    "useCompilerModule": true,
    "userConfirmedUseCompilerModuleSwitch": false,
    "packNpmManually": false,
    "packNpmRelationList": [],
    "babelSetting": {
      "ignore": [],
      "disablePlugins": [],
      "outputPath": ""
    }
  },
  "condition": {},
  "editorSetting": {
    "tabIndent": "insertSpaces",
    "tabSize": 2
  }
}
```

### Must-Know Settings

| Item | Value | Notes |
|---|---|---|
| `libVersion` | e.g. `3.5.0` | Base library version. Too new and user coverage is insufficient; too old and new APIs are unavailable. "Latest stable - 1" is safer |
| `setting.es6` | `true` | ES6 to ES5 transpilation |
| `setting.enhance` | `true` | Enhanced compilation, **must enable**, supports async/await etc. |
| `setting.minified` | `true` | Minify on upload |
| `setting.urlCheck` | `false` in development / `true` in production | When off, you can debug with unconfigured domains; **be sure to turn it on and verify before launch** |
| `packNpmManually` | `false` | Configure mappings when building npm manually |

### project.private.config.json

Put personal overrides (such as local `urlCheck`) here and add it to `.gitignore`, so teammates don't overwrite each other.

---

## V. sitemap.json

```json
{
  "desc": "关于本文件的更多信息，请参考文档 https://developers.weixin.qq.com/miniprogram/dev/framework/sitemap.html",
  "rules": [
    { "action": "allow", "page": "pages/index/index" },
    { "action": "disallow", "page": "pages/mine/mine" },
    { "action": "allow", "page": "*" }
  ]
}
```

Rules are matched from top to bottom; the first match wins. Internal pages you don't want discovered (such as the profile center, payment results) should be set to `disallow`.

---

## VI. theme.json (Dark Mode / Theme)

```json
{
  "light": {
    "navBgColor": "#ffffff",
    "textColor": "#333333"
  },
  "dark": {
    "navBgColor": "#1a1a1a",
    "textColor": "#e5e5e5"
  }
}
```

Together with `app.json`:

```json
{
  "darkmode": true,
  "themeLocation": "theme.json"
}
```

Then reference theme variables in WXSS using `@media (prefers-color-scheme: dark)` or `var(--xxx)`.

Listening for changes on a page:

```js
wx.onThemeChange(({ theme }) => { /* 'dark' | 'light' */ })
```

---

## VII. npm Support (Build npm)

1. In `package.json`, `npm i vant-weapp -S`
2. Tools → Build npm (generates `miniprogram_npm/`)
3. Reference in a page/component json:

```json
{
  "usingComponents": {
    "van-button": "@vant/weapp/button/index"
  }
}
```

Notes:

- **Do not** commit `miniprogram_npm` to git (just rebuild it).
- Dependencies that include `node:` built-in modules will fail to build; switch packages.
- Building npm adds to bundle size; avoid it if you can.
- With pnpm, builds may fail due to symlinks; use npm or yarn.

---

## VIII. Multi-Environment Configuration

`config/env.js`:

```js
const ENV = {
  develop: {
    baseURL: 'https://dev-api.example.com',
    envName: 'development'
  },
  trial: {
    baseURL: 'https://test-api.example.com',
    envName: 'trial'
  },
  release: {
    baseURL: 'https://api.example.com',
    envName: 'production'
  }
}

function getEnv() {
  // wx.getAccountInfoSync is synchronous and can be called before startup
  const { miniProgram } = wx.getAccountInfoSync()
  const envVersion = miniProgram.envVersion || 'develop' // develop | trial | release
  return ENV[envVersion] || ENV.develop
}

module.exports = { getEnv }
```

**Note**: `envVersion` is obtained via `wx.getAccountInfoSync()` and returns `develop` / `trial` / `release`; it is the most reliable way to distinguish environments (do not use undocumented APIs such as `__wxConfig`).

Domains for all three environments must be added to the "Server Domains" whitelist (during development you can bypass with `urlCheck: false`, but production must configure them).

---

## IX. ext.json (Third-Party Platforms)

Only needed when a third-party service provider undertakes development on your behalf. The `extAppid` inside determines the sandbox environment.

For a regular self-owned Mini Program, keep `ext.json` absent or set to `{"extEnable": false}`.

---

## X. Worker

```js
// In a page
const worker = wx.createWorker('workers/calc.js')
worker.postMessage({ type: 'sum', data: [1, 2, 3] })
worker.onMessage((res) => { console.log(res) })
worker.terminate()
```

Limitations: inside a Worker you **cannot** use most APIs such as `wx.request` and `wx.setStorage`; only a few such as `wx.getStorageSync` are available. Suitable for pure computation (image processing, encryption/decryption, sorting large datasets).

---

## XI. Build and Source Analysis

- "Debugger → Sources" shows compiled code, for investigating behavioral differences after transpilation.
- "Details → Basic Info" shows bundle composition, helping locate the big items (usually images and third-party libraries).
- "Debugger → AppData" shows page data in real time; most intuitive when changing data in code.
- "Debugger → Storage" lets you modify the cache manually, very handy for testing abnormal states.

---

## XII. Common Configuration Errors Reference

| Symptom | Cause | Fix |
|---|---|---|
| Page won't open, reports "page not found" | Page not registered in `app.json` / misspelled path / page is in a subpackage but not in `subPackages.pages` | Register it, check path casing |
| tabBar icons not showing | Used a network image / too large / path starts with `/` | Use local images with relative paths |
| Component doesn't render | `usingComponents` not declared in json / wrong component path / component json missing `"component": true` | Check each one |
| Blank screen on real device while simulator works | `urlCheck` turned off but domains not configured for production / using `window`, `document` | Configure domains, remove browser APIs |
| Upload reports "package size exceeds limit" | Main package > 2MB | Subpackage, move images to a CDN, remove unused npm packages |
| Compilation reports "not valid JSON" | Comments / trailing commas in json | Strict JSON, no comments |
| `wx:for` reports duplicate key | `wx:key` uses a duplicate value | Use a unique field or `*this` |
| Subpackage page styles missing | Independent subpackage does not inherit `app.wxss` | Put styles in the subpackage or component |
