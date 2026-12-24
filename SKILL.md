---
name: wechat-miniprogram
description: 创建、开发、调试、上线微信小程序时使用。覆盖从账号注册与备案、工程搭建、WXML/WXSS/JS 语法、内置组件与 API、云开发、微信支付、登录与手机号、性能优化、隐私合规与审核驳回、流量主变现、踩坑与自动化测试的完整链路，内含可直接复用的脚手架与代码片段。
---

# 微信小程序创造与制造

> 英文版入口 English version: [SKILL.en.md](SKILL.en.md) · 英文专题目录 [references/en](references/en/README.md)

这份 Skill 是「从想法到上线」的操作手册：既教怎么写代码，也教怎么过审、怎么不踩坑、怎么省时间。
不确定先读哪篇时，看下面的**任务定位表**；要动手做新项目，直接跳到**工作流 A**。

---

## 一、十条铁律（违反必出事）

1. **密钥永不进客户端。** AppSecret、商户号 APIv3 密钥、证书私钥只能存在于服务端/云函数。客户端只有 AppID。
2. **登录态只能在服务端建立。** `wx.login` 拿到的 code 必须发到后端换 `openid`/`session_key`；不要在前端拼接身份，不要把 `session_key` 下发到前端。
3. **所有 `wx.request` 域名必须先在「开发管理 → 开发设置 → 服务器域名」配置**，且为 HTTPS（不能带端口、不能是 IP、不能是 localhost）。忘了配 = 真机全红。
4. **调隐私接口前必须先同步隐私授权。** 后台《小程序用户隐私保护指引》声明了什么，才能调什么；未声明的接口会被直接禁用（不是报错，是静默不可用）。详见 `references/09-合规与审核.md`。
5. **`setData` 只传变化的最小数据。** 单次 `setData` 数据 > 256KB 会抛错，频繁调用会掉帧。列表用 `this.setData({ ['list[' + i + '].x']: v })`。
6. **主包 ≤ 2MB，总包 ≤ 30MB（含分包）。** 超了就分包或上 CDN，别硬删功能。
7. **头像昵称走「头像昵称填写能力」**（`<button open-type="chooseAvatar">` + `<input type="nickname">`），`wx.getUserInfo` / `wx.getUserProfile` 已不可用于获取真实头像昵称。
8. **手机号组件要花钱。** `<button open-type="getPhoneNumber">` 2023-08-28 起按 0.03 元/次计费，每账号 1000 次体验额度（开发版/体验版/正式版共用）。上线前确认余额，否则线上用户点不动。
9. **小程序必须先备案才能上架。** 备案在微信公众平台提交，走工信部系统，通常 1–20 个工作日。
10. **审核前跑一遍 `references/09-合规与审核.md` 的驳回清单。** 90% 的驳回是「类目不符 / 有测试数据 / 有未完成功能 / 诱导分享 / 隐私政策缺失」这几类。

---

## 二、任务定位表（30 秒找到该读哪篇）

| 你要做的事 | 读这篇 |
|---|---|
| 从零做一个新小程序，不知道顺序 | `references/00-从零到上线.md` |
| 搞清楚目录结构、`app.json` 每个字段、编译配置 | `references/01-工程与配置.md` |
| 写页面、数据绑定、事件、生命周期、WXS | `references/02-语法速查.md` |
| 用哪个内置组件、自定义组件、behaviors、插槽 | `references/03-组件速查.md` |
| 查某个 API 叫什么、怎么调、有什么限制 | `references/04-API速查.md` |
| 登录、会话、openid/unionid、手机号、头像昵称 | `references/05-登录与用户体系.md` |
| 请求封装、域名、鉴权、上传下载、WebSocket | `references/06-网络与后端.md` |
| 用云开发省掉服务器（云函数/数据库/存储/云调用） | `references/07-云开发.md` |
| 接微信支付、下单、回调、退款、对账 | `references/08-微信支付.md` |
| 备案、隐私协议、类目资质、内容安全、过审 | `references/09-合规与审核.md` |
| 启动慢、卡顿、包太大、体验评分低 | `references/10-性能优化.md` |
| 上传、提审、灰度、监控、埋点、回滚 | `references/11-发布与运维.md` |
| 流量主广告、交易组件、分享裂变、订阅消息 | `references/12-变现与增长.md` |
| 遇到诡异 bug，先查踩坑清单 | `references/13-踩坑清单.md` |
| 安全自查（越权、注入、密钥泄漏） | `references/14-安全.md` |
| 真机调试、自动化测试、CI 上传 | `references/15-调试与测试.md` |
| UI 规范、WeUI、暗黑模式、响应式 | `references/16-设计与交互.md` |

配套资产：

- `assets/templates/minimal/` — 最小可运行项目（tabBar + 请求封装 + 登录），复制即用
- `assets/templates/cloudbase/` — 云开发项目（云函数 + 数据库 + 调用示例）
- `assets/snippets/` — 单文件代码片段（请求封装、登录、支付、海报、隐私弹窗、分包配置…）
- `scripts/new-project.ps1` — 一键复制模板并替换 AppID

---

## 三、工作流 A：从零创建一个新小程序

> 目标：一个能跑、能提审、能上线的完整项目。每步都有明确产物和验证方式。

### 第 1 步：确认可行性与类目（30 分钟，别跳过）

- 明确「一句话功能」：给谁、解决什么、核心交互是什么。
- 在 [服务类目](https://developers.weixin.qq.com/miniprogram/product/material/) 找最贴近的类目，**看清是否需要资质**（如医疗、金融、教育、直播、招聘、房产都要额外资质）。
- 个人主体：不能做支付、不能做电商、类目受限，只能做工具/内容类。**要商业化就必须企业主体。**
- 检查功能是否属于平台禁止/限制范围（虚拟支付、诱导分享、抽奖、多级分销、代购返利）。

**产物**：一句话定位 + 类目 + 主体类型 + 需要的资质清单。

### 第 2 步：注册与认证（1–3 天）

1. [mp.weixin.qq.com](https://mp.weixin.qq.com) → 立即注册 → 小程序 → 邮箱激活 → 主体信息登记。
2. 企业主体做**微信认证**（300 元/年），否则无法用支付、手机号组件、部分开放能力。
3. 记录 **AppID**，AppSecret 生成后立刻存进密码管理器和后端环境变量。

**产物**：AppID 就位，AppSecret 只存在于服务端。

### 第 3 步：备案（1–20 个工作日，越早越好）

- 入口：公众平台 → 设置 → 基本设置 → 小程序备案。
- 需要：主体证件、法人/负责人身份证、手机号、服务内容类型、应急联系人、承诺书。
- 备案通过前可以开发调试（用体验版），但**不能发布上线**。
- 详见 `references/09-合规与审核.md` 备案章节。

### 第 4 步：搭工程（1 小时）

```powershell
# 在 workspace 里生成项目
pwsh -File "<skill目录>\scripts\new-project.ps1" -Name my-mp -Template minimal -AppId wx1234567890abcdef
```

或手动：微信开发者工具 → 新建项目 → 选目录 → 填 AppID → 模板选「不使用云服务 / 云开发」。

必须立刻做的四件事：
1. `project.config.json` 里确认 `appid`、`compileType: "miniprogram"`、`libVersion`（基础库版本）。
2. `app.json` 里填 `pages`、`window`、`tabBar`（如需要）、`style: "v2"`、`lazyCodeLoading: "requiredComponents"`。
3. 建 `utils/request.js`（统一请求、鉴权、错误处理），不要每页裸写 `wx.request`。
4. 建 `config/env.js` 区分开发/体验/正式环境的 baseURL。

**产物**：开发者工具里能编译、能预览。

### 第 5 步：实现核心闭环（主工作量）

顺序建议（先跑通再美化）：

```
页面骨架（wxml + wxss，用 WeUI 或自建设计 token）
  → 数据层（request 封装 + 接口联调 / 或云函数）
  → 登录态（静默登录 + 需要时再授权）
  → 核心交互（列表/表单/详情/支付）
  → 空态、加载态、错误态、失败重试
  → 分享、订阅消息、返回顶部等体验细节
```

写代码时对照：`02-语法速查.md`（语法）→ `03-组件速查.md`（组件）→ `04-API速查.md`（接口）。

### 第 6 步：配置隐私与域名（上线前必做，否则线上直接不可用）

1. 「开发管理 → 开发设置 → 服务器域名」：request / uploadFile / downloadFile / socket 四类都要配。
2. 「设置 → 服务内容声明 → 用户隐私保护指引」：把你实际收集的信息逐项声明（位置、相册、手机号、剪贴板、通讯录、麦克风…）。
3. 代码里接入隐私弹窗（`wx.getPrivacySetting` + `<button open-type="agreePrivacyAuthorization">`），模板见 `assets/snippets/privacy-popup.md`。
4. 确认 `sitemap.json`、`app.json` 的 `requiredPrivateInfos`（如用了 `getLocation`、`chooseLocation` 必须声明）。

### 第 7 步：自检与提审

按 `references/09-合规与审核.md` 的**驳回清单**逐项打勾，然后：

```
开发者工具 → 上传 → 版本号 + 备注
公众平台 → 版本管理 → 提交审核（填功能页面、类目、测试账号）
审核通过 → 发布（可全量或分阶段）
```

### 第 8 步：上线后

- 打开「运维中心」看错误日志、看「性能监控」看启动耗时。
- 埋点：`wx.reportEvent` / `wx.reportAnalytics` 或自建。
- 建版本回滚预案：审核通过后先 10% 灰度 → 观察 → 全量。

---

## 四、工作流 B：接手一个现有小程序（体检清单）

按顺序跑，每项都能在 5 分钟内出结论：

1. **包体**：开发者工具「详情 → 基本信息」看主包/分包大小，主包 > 1.8MB 就要预警。
2. **基础库**：`project.config.json` 的 `libVersion` 与「设置 → 基本设置 → 基础库最低版本」是否一致；用户覆盖率高不高。
3. **域名**：`grep -r "https://" --include=*.js` 找出所有硬编码域名，核对是否都在白名单。
4. **密钥**：`grep -rniE "appsecret|api[_-]?key|secret|token" --include=*.js` 看有没有硬编码。
5. **隐私**：搜 `wx.getLocation|chooseMedia|getPhoneNumber|getClipboardData|chooseAddress` 等隐私接口，确认后台指引已声明。
6. **setData 滥用**：搜 `setData(` 里是否传了整表、大数组、`this.data` 全量。
7. **生命周期**：`app.js` 里 `onLaunch` 是否做了耗时同步操作（阻塞启动）。
8. **废弃 API**：搜 `wx.getUserInfo`、`wx.createLivePlayerContext`（旧）、`wx.getSystemInfo`（建议换 `getWindowInfo` 等细分 API）。
9. **调试残留**：`console.log`、测试环境 baseURL、写死的测试手机号。
10. **审核风险**：是否有「功能开发中」「敬请期待」「点击跳转外链」等占位页。

输出一份体检报告，再决定先修什么。

---

## 五、工作流 C：出错时的定位套路

小程序报错分四层，从上往下排：

```
① 编译/构建错误 → 控制台红字，通常是 JSON 语法、路径、组件未声明
② 逻辑错误 → JS 异常，看 AppData 和 Sources 断点
③ 接口错误 → fail 回调 / errMsg，看 errCode（重点：域名、权限、额度、签名）
④ 渲染异常 → 样式不生效、布局错乱，看 WXML 结构与 wxss 选择器
```

高频症状速查：

| 症状 | 最可能原因 | 处理 |
|---|---|---|
| 真机白屏，工具正常 | 域名未配 / ES6 转 ES5 关闭 / 用了 Node API | 配域名、开「增强编译」、检查 `require` |
| `request:fail url not in domain list` | 服务器域名没配 | 后台加域名 + 重启工具 |
| `request:fail ssl handshake failed` | 证书链不全 / TLS 版本低 | 用 SSL Labs 测，补中间证书 |
| 点手机号无反应 | 额度用尽 / 未认证 / 非企业主体 | 查 errno 1400001，充值或换方案 |
| 隐私接口静默失败 | 指引未声明该信息 | 后台补声明，重新提审 |
| 图片不显示 | 用了 http / 域名未配 / 本地临时路径跨页失效 | 用 https 或 CDN |
| 分包页面 404 | `subPackages` 路径写错 / 用了绝对路径 | 路径以分包根为基准 |
| `setData` 后视图不更新 | 直接改 `this.data.xxx` / key 路径写错 | 用 `setData`，数组用 `'list[0].a'` |
| 分享卡片没图 | 图片比例不是 5:4 / 尺寸 > 128KB | 用 500x400，<128KB |
| 审核被拒「类目不符」 | 实际功能超出所选类目 | 补类目或删功能 |

更全的清单见 `references/13-踩坑清单.md`。

---

## 六、开发者工具与 CLI 常用命令

```powershell
# 安装位置（Windows 默认）
"C:\Program Files (x86)\Tencent\微信web开发者工具\cli.bat"

# 常用命令
cli.bat open --project "D:\code\my-mp"                 # 打开项目
cli.bat preview --project "D:\code\my-mp" --qr-format terminal
cli.bat upload --project "D:\code\my-mp" -v "1.0.0" -d "首次提审"
cli.bat auto --project "D:\code\my-mp" --auto-port 9420 # 自动化端口（配合 miniprogram-automator）
cli.bat quit                                            # 退出
```

> CLI 需要先在工具里开启「设置 → 安全设置 → 服务端口」。

CI 上传（免开 GUI）可用 [miniprogram-ci](https://www.npmjs.com/package/miniprogram-ci)：

```js
const ci = require('miniprogram-ci')
const project = new ci.Project({ appid, type: 'miniProgram', projectPath, privateKeyPath, ignores: ['node_modules/**/*'] })
await ci.upload({ project, version: '1.0.0', desc: 'CI', setting: { es6: true, minify: true } })
```

私钥在「开发管理 → 开发设置 → 小程序代码上传密钥」下载，注意 IP 白名单。

---

## 七、官方文档索引（写代码时优先查这里，别猜）

| 内容 | 地址 |
|---|---|
| 框架总览 | https://developers.weixin.qq.com/miniprogram/dev/framework/ |
| 全局/页面配置 | https://developers.weixin.qq.com/miniprogram/dev/reference/configuration/app.html |
| WXML | https://developers.weixin.qq.com/miniprogram/dev/reference/wxml/ |
| WXSS | https://developers.weixin.qq.com/miniprogram/dev/framework/view/wxss.html |
| 内置组件 | https://developers.weixin.qq.com/miniprogram/dev/component/ |
| API 总览 | https://developers.weixin.qq.com/miniprogram/dev/api/ |
| 服务端接口 | https://developers.weixin.qq.com/miniprogram/dev/OpenApiDoc/ |
| 云开发 | https://developers.weixin.qq.com/miniprogram/dev/wxcloudservice/wxcloud/ |
| 微信支付（APIv3） | https://pay.weixin.qq.com/doc/ |
| 隐私保护指引填写 | https://developers.weixin.qq.com/miniprogram/dev/framework/user-privacy/ |
| 隐私协议开发指南 | https://developers.weixin.qq.com/miniprogram/dev/framework/user-privacy/PrivacyAuthorize.html |
| 手机号快速验证组件 | https://developers.weixin.qq.com/miniprogram/dev/framework/open-ability/getPhoneNumber.html |
| 备案操作指引 | https://developers.weixin.qq.com/miniprogram/product/record/record_guidelines.html |
| 服务类目与资质 | https://developers.weixin.qq.com/miniprogram/product/material/ |
| 运营规范（红线） | https://developers.weixin.qq.com/miniprogram/product/reject.html |
| 性能优化 | https://developers.weixin.qq.com/miniprogram/dev/framework/performance/ |
| 体验评分 | https://developers.weixin.qq.com/miniprogram/dev/framework/audits/audits.html |
| 安全指引 | https://developers.weixin.qq.com/miniprogram/dev/framework/security.html |
| 基础库更新日志 | https://developers.weixin.qq.com/miniprogram/dev/framework/release/ |
| WeUI 组件库 | https://github.com/Tencent/weui-wxss |
| 开发者社区（搜报错） | https://developers.weixin.qq.com/community/minihome |

**版本类事实（基础库版本、计费单价、审核规则）会变**：写进代码前先去官方文档确认，不要照抄记忆里的数字。

---

## 八、本项目里写小程序的代码约定

写代码时默认按这套来，别引入额外风格：

- **模块**：CommonJS（`require`/`module.exports`）；需要 npm 包时开「构建 npm」。ESM 也能用，但混用会出问题，全项目统一一种。
- **异步**：一律 Promise 化后再用 `async/await`，封装在 `utils/promise.js`（`wx.request` 等回调 API）。不要满屏回调金字塔。
- **目录**：`pages/`、`components/`、`utils/`、`services/`（接口）、`config/`、`static/`（图片用 CDN 就别放）。一个页面一个目录，四件套同名。
- **样式**：用 rpx；颜色/字号/间距抽成 `app.wxss` 的 CSS 变量；禁止行内魔法数字。
- **命名**：事件 `onXxx`，接口 `getXxx/postXxx`，组件属性 kebab-case。
- **错误处理**：`request` 封装里统一 toast + 上报；页面只处理业务分支。
- **注释**：只写「为什么」，不写「是什么」。
- **不要**：不要在 `onLaunch` 里做耗时同步；不要在 `onShow` 里无条件重复请求；不要用 `wx.getSystemInfoSync` 做布局计算（用 `wx.getWindowInfo` + `wx.getMenuButtonBoundingClientRect`）。

---

## 九、典型场景速查（直接抄）

| 场景 | 做法 | 片段 |
|---|---|---|
| 静默登录 | `wx.login` → code 换 token → 存 storage → 请求头带 token | `assets/snippets/login.js` |
| 登录态过期 | 拦截 401 → 重新 login → 重放原请求 | `assets/snippets/request.js` |
| 获取头像昵称 | `chooseAvatar` 按钮 + `type="nickname"` 输入框 | `assets/snippets/avatar-nickname.md` |
| 隐私弹窗 | `getPrivacySetting` + `agreePrivacyAuthorization` 按钮 | `assets/snippets/privacy-popup.md` |
| 上拉加载分页 | `onReachBottom` + `loading` 锁 + `hasMore` | `assets/snippets/pagination.md` |
| 生成分享海报 | Canvas 2D 绘制 → `canvasToTempFilePath` → 保存相册 | `assets/snippets/poster.md` |
| 微信支付 | 后端下单 → `wx.requestPayment` → 后端回调幂等 | `assets/snippets/pay.md` |
| 订阅消息 | `wx.requestSubscribeMessage` → 后端 `subscribeMessage.send` | `assets/snippets/subscribe.md` |
| 分包 | `app.json` 的 `subPackages` + `preloadRule` | `assets/snippets/subpackage.md` |
| 骨架屏 | 首屏占位 + 数据到位后切换 | `assets/snippets/skeleton.md` |

---

## 十、动手前最后确认

- [ ] 我有 AppID 吗？主体是企业还是个人？（决定能不能支付/手机号）
- [ ] 类目选好了吗？需要资质吗？
- [ ] 后端在哪里？域名备案了吗？HTTPS 吗？
- [ ] 会不会收集个人信息？会 → 必须先写隐私指引
- [ ] 主包会超 2MB 吗？需要分包吗？
- [ ] 备案开始了吗？

任何一项不确定，先回答它再写代码——否则后面返工的成本是十倍。
