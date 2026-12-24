# cloudbase —— 云开发模板

跑通「云函数 + 数据库 + openid」最小闭环，不需要服务器、不需要配域名。

## 跑起来的四步

1. 微信开发者工具 → 导入项目 → 选择本目录。
2. 工具左上角点「云开发」→ 开通环境（免费额度足够开发）。
3. 把 `app.js` 里的 `CLOUD_ENV` 改成你的环境 ID（形如 `prod-1g2h3j4k`）。
4. 右键 `cloudfunctions/login` → 「上传并部署：云端安装依赖」。
5. 云开发控制台 → 数据库 → 新建集合 `todos`（权限选「仅创建者可读写」）。
6. 编译。首页应显示 openid 与记录数。

## 结构

```
cloudbase/
├── app.js                       # wx.cloud.init + 静默登录
├── app.json
├── app.wxss
├── pages/index/                 # 演示：调云函数 + 读写数据库
└── cloudfunctions/
    └── login/                   # 用 getWXContext 拿 openid，自动建用户
```

## 关键点

| 点 | 说明 |
|---|---|
| `cloud.getWXContext()` | openid 由微信注入，**客户端不可伪造**，这是云开发最大的安全价值 |
| `cloud.DYNAMIC_CURRENT_ENV` | 自动使用当前环境，避免写死 |
| 数据库权限 | 敏感集合选「仅管理端可读写」，只能通过云函数访问 |
| 集合需先创建 | 代码里 `add` 到不存在的集合会报错 |
| 云函数超时默认 3s | 控制台可调到 60s |

## 上线前

- [ ] `CLOUD_ENV` 生产环境 ID 正确
- [ ] 数据库权限逐集合确认（别留「所有人可写」）
- [ ] 高频查询字段加索引（否则数据量上去会超时）
- [ ] 估算用量与费用
- [ ] `urlCheck` 改回 `true`（如同时用外部接口）
