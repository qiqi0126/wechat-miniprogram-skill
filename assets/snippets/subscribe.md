# 订阅消息

> 一次性订阅：用户授权一次，只能发一条。必须由用户**点击**触发授权，不能自动调。

## 前端：请求授权

```js
// 在「开启提醒」按钮的点击事件里调用
async onSubscribe() {
  const tmplIds = ['模板ID_1', '模板ID_2']   // 一次最多 3 个

  try {
    const res = await new Promise((resolve, reject) => {
      wx.requestSubscribeMessage({ tmplIds, success: resolve, fail: reject })
    })

    const accepted = tmplIds.filter((id) => res[id] === 'accept')

    if (!accepted.length) {
      return wx.showToast({ title: '未开启提醒', icon: 'none' })
    }

    // 通知后端记录授权（后端发送时要用）
    await api.saveSubscribe({ tmplIds: accepted })

    wx.showToast({ title: '已开启', icon: 'success' })
  } catch (e) {
    // 常见：20004 用户拒绝、20001 模板不存在、20002 模板被删
    console.warn('[subscribe] fail', e)
    wx.showToast({ title: '授权失败', icon: 'none' })
  }
}
```

### 最佳时机

| 时机 | 通过率 |
|---|---|
| 用户刚完成一次操作（下单、预约） | 高 |
| 用户主动点「提醒我」 | 高 |
| 一进小程序就请求 | 极低，且可能被判定骚扰 |

## 云函数发送（云调用，免 access_token）

```js
// cloudfunctions/sendNotice/index.js
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext()
  const { tmplId, page, data } = event

  try {
    const res = await cloud.openapi.subscribeMessage.send({
      touser: OPENID,
      templateId: tmplId,
      page: page || 'pages/index/index',
      miniprogramState: 'formal',      // developer | trial | formal
      lang: 'zh_CN',
      data
    })
    return { ok: true, res }
  } catch (err) {
    // 43101 用户拒收；47003 模板参数不合法；45009 频率限制
    return { ok: false, errCode: err.errCode, errMsg: err.errMsg }
  }
}
```

`config.json`：

```json
{
  "permissions": {
    "openapi": ["subscribeMessage.send"]
  }
}
```

## 自建后端发送

```
POST https://api.weixin.qq.com/cgi-bin/message/subscribe/send?access_token=ACCESS_TOKEN
{
  "touser": "OPENID",
  "template_id": "TMPL_ID",
  "page": "pages/order/detail?id=1",
  "miniprogram_state": "formal",
  "lang": "zh_CN",
  "data": {
    "thing1": { "value": "订单已发货" },
    "character_string2": { "value": "SF1234567890" },
    "time3": { "value": "2026-12-12 10:00:00" }
  }
}
```

## 模板字段类型限制（选模板时就要注意）

| 类型 | 限制 |
|---|---|
| `thing` | 20 个以内字符 |
| `character_string` | 32 位以内数字/字母/符号 |
| `number` | 32 位以内数字 |
| `amount` | 金额，1 个币种符号 + 10 位数字 |
| `date` / `time` | 日期/时间格式 |
| `phrase` | 5 个以内汉字 |
| `name` | 10 个以内汉字 |

**超长会被截断或报错 47003**，发送前必须裁剪。

## 常见错误码

| 码 | 含义 |
|---|---|
| 40003 | openid 无效 |
| 43101 | 用户拒收（曾拒绝或未订阅） |
| 47003 | 模板参数不合法（长度/类型） |
| 45009 | 接口调用超过限制 |
| 40037 | 模板 ID 无效 |

## 检查清单

- [ ] 模板已在后台申请并通过
- [ ] 授权在用户点击事件里触发（不是 `onLoad`）
- [ ] 只发被 `accept` 的模板
- [ ] 字段长度符合类型限制
- [ ] 后端记录每条订阅的使用情况（一次性模板用一次就没了）
- [ ] 发送失败有日志，不要静默丢
