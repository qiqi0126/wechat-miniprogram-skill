# 分包与预下载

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

## 目录结构

```
my-mp/
├── pages/               # 主包
├── packageOrder/        # 分包（结构与主包一致）
│   └── pages/
│       ├── list/index.js|json|wxml|wxss
│       └── detail/...
├── packageUser/
└── packageActivity/
```

## 跳转

```js
wx.navigateTo({ url: '/packageOrder/pages/detail/index?id=1' })
```

**注意**：分包页面**不能**做 tabBar 页面。

## 分包内的引用

```js
// 从分包根算起
const fmt = require('../../utils/format')     // 主包的 utils
const comp = require('../components/card')    // 分包内的组件（推荐放分包内）
```

独立分包（`independent: true`）**不能**引用主包资源、不能用 `getApp()`、不继承 `app.wxss`。

## 分包大小规则

| 项 | 上限 |
|---|---|
| 主包 | 2MB |
| 单个分包 | 2MB |
| 所有包总计 | 30MB |
| 预下载配额 | 约 2MB（同一时刻） |

## 分包策略

```
主包：启动必需
  - tabBar 页面
  - 登录/授权相关
  - 公共组件与 utils（谨慎，别塞太多）

分包：按业务域拆
  - 订单
  - 用户中心（设置、地址、优惠券）
  - 活动（低频）
  - 大图/长文内容
```

**判断标准**：主包只保留「首屏必须」的东西。任何「用户可能不点」的功能都进分包。

## 检查方法

- 开发者工具「详情 → 基本信息」看各包体积。
- 上传后后台也会显示包体分析。
- 主包 > 1.8MB 就该预警。

## 常见坑

| 坑 | 原因 |
|---|---|
| 分包页面 404 | `pages` 路径以主包为基准写了 |
| 分包内组件加载失败 | 路径错或组件未在分包内声明 |
| 独立分包白屏 | 用了主包的组件/样式/getApp |
| 预下载无效 | 配额已满 / 规则写错 |
| 主包还是超限 | 图片没上 CDN / 引了整包组件库 |
