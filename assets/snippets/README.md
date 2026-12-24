# snippets —— 可复制的代码片段

每个文件都是独立可用的，拷进项目后按注释改路径/域名即可。

| 文件 | 用途 | 放在哪 |
|---|---|---|
| `request.js` | 请求封装（401 重登重放、重试、统一错误） | `utils/request.js` |
| `login.js` | 静默登录 + token 管理 + 并发去重 | `utils/auth.js` |
| `privacy-popup.md` | 隐私授权弹窗（完整 wxml+js+css） | 页面内 |
| `pagination.md` | 分页列表（下拉刷新 + 上拉加载 + 三态） | 页面内 |
| `poster.md` | Canvas 2D 生成分享海报并保存相册 | 页面内 |
| `pay.md` | 微信支付完整调用（下单→支付→轮询） | 页面内 |
| `subscribe.md` | 订阅消息授权与发送 | 页面 + 云函数 |
| `subpackage.md` | 分包 + 预下载配置 | `app.json` |
| `skeleton.md` | 骨架屏（CSS 微光动画） | 页面内 |
| `avatar-nickname.md` | 头像昵称填写能力 | 页面内 |

## 约定

- 所有片段假定已存在 `utils/request.js` 与 `config/env.js`。
- 用到 `getToken` 的地方，都指 `utils/auth.js` 导出的方法。
- 片段里的域名、模板 ID、广告位 ID 都是占位符，替换成你自己的。
