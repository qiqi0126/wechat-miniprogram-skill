# minimal —— 最小可运行的小程序模板

复制这个目录到你的工作区即可开始，不需要任何依赖、不需要后端（默认用本地 mock 数据）。

## 包含什么

```
minimal/
├── app.js                    # 入口：静默登录、系统信息、版本更新
├── app.json                  # 页面、tabBar、全局组件、按需注入
├── app.wxss                  # 设计 token + 工具类
├── project.config.json       # 工具配置（appid 为 touristappid 游客模式）
├── sitemap.json
├── config/env.js             # 开发/体验/正式三环境
├── utils/
│   ├── auth.js               # 静默登录、token 管理、并发去重
│   └── request.js            # 请求封装：401 重登重放、重试、统一错误
├── services/demo.js          # 演示数据源（接真实接口后删除）
├── components/state-view/    # 加载中 / 空态 / 错误态 三态组件
└── pages/
    ├── index/                # 列表页：三态 + 下拉刷新 + 上拉加载
    └── mine/                 # 个人中心：头像昵称填写、手机号组件、注销入口
```

## 怎么用

1. 微信开发者工具 → 导入项目 → 选择本目录。
2. AppID 填你自己的（或用测试号先看效果）。
3. 编译，首页应该能看到 5 条演示数据，切换 tab 能到「我的」。

## 接真实后端

1. 改 `config/env.js` 里的三个 `baseURL`。
2. 把 `pages/index/index.js` 里的 `require('../../services/demo')` 换成你的 `services/xxx.js`。
3. 删掉 `services/demo.js`。
4. 后台配置服务器域名（request / uploadFile / downloadFile / socket 四类）。

## 上线前必改

- [ ] `project.config.json` 的 `appid` 换成真实 AppID
- [ ] `app.json` 的 `navigationBarTitleText` 换成真实名称
- [ ] `config/env.js` 三个环境域名
- [ ] `setting.urlCheck` 改回 `true`
- [ ] 删除所有 `console.log`
- [ ] 后台配置隐私保护指引
- [ ] 部署后端并确认 `/api/auth/login` 可用
