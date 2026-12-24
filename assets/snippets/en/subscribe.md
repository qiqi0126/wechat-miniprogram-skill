# Subscription Messages

> One-time subscription: the user authorizes once, and only one message can be sent. Authorization must be triggered by a user **click**; it cannot be called automatically.

## Front end: request authorization

```js
// Call in the click handler of the "Enable reminders" button
async onSubscribe() {
  const tmplIds = ['模板ID_1', '模板ID_2']   // At most 3 at a time

  try {
    const res = await new Promise((resolve, reject) => {
      wx.requestSubscribeMessage({ tmplIds, success: resolve, fail: reject })
    })

    const accepted = tmplIds.filter((id) => res[id] === 'accept')

    if (!accepted.length) {
      return wx.showToast({ title: '未开启提醒', icon: 'none' })
    }

    // Tell the backend to record the authorization (needed when the backend sends)
    await api.saveSubscribe({ tmplIds: accepted })

    wx.showToast({ title: '已开启', icon: 'success' })
  } catch (e) {
    // Common: 20004 user declined, 20001 template does not exist, 20002 template deleted
    console.warn('[subscribe] fail', e)
    wx.showToast({ title: '授权失败', icon: 'none' })
  }
}
```

### Best timing

| Timing | Approval rate |
|---|---|
| User has just completed an action (placing an order, booking) | High |
| User actively taps "Remind me" | High |
| Requested as soon as the Mini Program opens | Very low, and may be judged as harassment |

## Sending from a cloud function (cloud call, no access_token needed)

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
    // 43101 user refused; 47003 invalid template parameters; 45009 rate limit
    return { ok: false, errCode: err.errCode, errMsg: err.errMsg }
  }
}
```

`config.json`:

```json
{
  "permissions": {
    "openapi": ["subscribeMessage.send"]
  }
}
```

## Sending from your own backend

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

## Template field type limits (pay attention when choosing a template)

| Type | Limit |
|---|---|
| `thing` | Up to 20 characters |
| `character_string` | Up to 32 digits/letters/symbols |
| `number` | Up to 32 digits |
| `amount` | Amount, 1 currency symbol + 10 digits |
| `date` / `time` | Date/time format |
| `phrase` | Up to 5 Chinese characters |
| `name` | Up to 10 Chinese characters |

**Values that are too long are truncated or raise error 47003**; trim them before sending.

## Common error codes

| Code | Meaning |
|---|---|
| 40003 | Invalid openid |
| 43101 | User refused (previously declined or not subscribed) |
| 47003 | Invalid template parameters (length/type) |
| 45009 | API call limit exceeded |
| 40037 | Invalid template ID |

## Checklist

- [ ] The template has been applied for and approved in the admin console
- [ ] Authorization is triggered in a user click event (not `onLoad`)
- [ ] Only send templates the user `accept`ed
- [ ] Field lengths comply with the type limits
- [ ] The backend records the usage of each subscription (a one-time template is gone after one use)
- [ ] Send failures are logged, not silently dropped
