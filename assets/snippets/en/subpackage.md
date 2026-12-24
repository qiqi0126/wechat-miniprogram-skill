# Subpackages and Preload

## app.json

```json
{
  "pages": [
    "pages/index/index",
    "pages/mine/mine"
  ],
  "subPackages": [
    {
      "root": "packageOrder",
      "name": "order",
      "pages": [
        "pages/list/index",
        "pages/detail/index",
        "pages/refund/index"
      ]
    },
    {
      "root": "packageUser",
      "name": "user",
      "pages": [
        "pages/setting/index",
        "pages/address/index",
        "pages/coupon/index"
      ]
    },
    {
      "root": "packageActivity",
      "name": "activity",
      "pages": [
        "pages/lottery/index"
      ],
      "independent": false
    }
  ],
  "preloadRule": {
    "pages/index/index": {
      "network": "all",
      "packages": ["packageOrder"]
    },
    "pages/mine/mine": {
      "network": "wifi",
      "packages": ["packageUser"]
    }
  }
}
```

## Directory structure

```
my-mp/
├── pages/               # main package
├── packageOrder/        # subpackage (same structure as the main package)
│   └── pages/
│       ├── list/index.js|json|wxml|wxss
│       └── detail/...
├── packageUser/
└── packageActivity/
```

## Navigation

```js
wx.navigateTo({ url: '/packageOrder/pages/detail/index?id=1' })
```

**Note**: subpackage pages **cannot** be tabBar pages.

## References within a subpackage

```js
// Relative to the subpackage root
const fmt = require('../../utils/format')     // utils from the main package
const comp = require('../components/card')    // component in the subpackage (recommended to place it there)
```

An independent subpackage (`independent: true`) **cannot** reference main-package resources, cannot use `getApp()`, and does not inherit `app.wxss`.

## Subpackage size rules

| Item | Limit |
|---|---|
| Main package | 2MB |
| Single subpackage | 2MB |
| Total of all packages | 30MB |
| Preload quota | About 2MB (at one time) |

## Subpackage strategy

```
Main package: required at startup
  - tabBar pages
  - Login/authorization related
  - Shared components and utils (be careful, don't put too much here)

Subpackages: split by business domain
  - Orders
  - User center (settings, addresses, coupons)
  - Activities (low frequency)
  - Large images / long-form content
```

**Rule of thumb**: keep only "must-have for the first screen" in the main package. Anything "the user may never tap" goes into a subpackage.

## How to check

- In DevTools, open "Details → Basic Info" to see each package's size.
- After upload, the admin console also shows a package size analysis.
- Warn as soon as the main package exceeds 1.8MB.

## Common pitfalls

| Pitfall | Cause |
|---|---|
| Subpackage page 404 | The `pages` paths were written relative to the main package |
| Component in a subpackage fails to load | Wrong path, or the component was not declared in the subpackage |
| Blank screen in an independent subpackage | Main-package components/styles/getApp were used |
| Preload has no effect | Quota is full / the rule is written incorrectly |
| Main package is still over the limit | Images are not on a CDN / a whole component library was imported |
