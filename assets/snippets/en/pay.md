# WeChat Pay (Complete Frontend Call Flow)

> The frontend is only responsible for "getting backend-signed parameters → invoking payment → polling the result". The amount, openid, and product are all determined by the backend.

## page.js

```js
const orderApi = require('../../services/order')

Page({
  data: {
    paying: false,
    orderNo: ''
  },

  async onPay() {
    if (this.data.paying) return          // Prevent duplicate taps
    this.setData({ paying: true })

    try {
      // 1) Create the order on the backend; it returns the parameters required by wx.requestPayment
      const params = await orderApi.create({
        goodsId: this.data.goodsId,
        count: 1
      })
      // params: { orderNo, timeStamp, nonceStr, package, signType, paySign }

      this.setData({ orderNo: params.orderNo })

      // 2) Invoke payment
      await new Promise((resolve, reject) => {
        wx.requestPayment({
          timeStamp: params.timeStamp,
          nonceStr: params.nonceStr,
          package: params.package,
          signType: params.signType || 'RSA',
          paySign: params.paySign,
          success: resolve,
          fail: reject
        })
      })

      // 3) Completing the payment action ≠ payment received; you must query the backend
      await this.pollStatus(params.orderNo)
    } catch (e) {
      const msg = (e && e.errMsg) || ''
      if (msg.indexOf('cancel') > -1) {
        wx.showToast({ title: '已取消支付', icon: 'none' })
      } else {
        wx.showToast({ title: '支付失败，请重试', icon: 'none' })
      }
    } finally {
      this.setData({ paying: false })
    }
  },

  async pollStatus(orderNo) {
    wx.showLoading({ title: '确认支付结果', mask: true })
    try {
      for (let i = 0; i < 10; i++) {
        const res = await orderApi.query(orderNo)
        if (res.status === 'paid') {
          wx.hideLoading()
          return wx.redirectTo({ url: `/pages/result/index?status=success&orderNo=${orderNo}` })
        }
        if (res.status === 'closed' || res.status === 'refunded') break
        await new Promise((r) => setTimeout(r, 800))
      }
      wx.hideLoading()
      wx.redirectTo({ url: `/pages/result/index?status=pending&orderNo=${orderNo}` })
    } catch (e) {
      wx.hideLoading()
      wx.redirectTo({ url: `/pages/result/index?status=pending&orderNo=${orderNo}` })
    }
  }
})
```

## page.wxml

```xml
<view class="pay-bar safe-bottom">
  <view class="price">¥{{ amount }}</view>
  <button
    class="btn-pay"
    loading="{{ paying }}"
    disabled="{{ paying }}"
    bindtap="onPay"
  >{{ paying ? '支付中' : '立即支付' }}</button>
</view>
```

## Backend Response Format (Convention)

```json
{
  "code": 0,
  "data": {
    "orderNo": "ORD202612120001",
    "timeStamp": "1765521600",
    "nonceStr": "5K8264ILTKCH16CQ2502SI8ZNMTM67VS",
    "package": "prepay_id=wx261234567890abcdef",
    "signType": "RSA",
    "paySign": "oR9d8PuhnIc+YZ8cBHFCwfgpcGg="
  }
}
```

## Things You Must Get Right

| Item | Notes |
|---|---|
| `package` format | Must be `prepay_id=xxx`; omitting `prepay_id=` causes a `fail` |
| `signType` | APIv3 uses `RSA` (not `MD5`/`HMAC-SHA256`) |
| Amount unit | Use **fen (cents)** throughout the entire chain |
| Post-payment confirmation | Poll the backend order status; do not trust `success` |
| Duplicate taps | `paying` lock |
| Callback | The backend must verify the signature and be idempotent (see `references/en/08-wechat-pay.md`) |
| Cancel branch | If `errMsg` contains `cancel`, do not show "Payment Failed" |

## Troubleshooting Common `fail` Errors

| errMsg | Cause |
|---|---|
| `requestPayment:fail cancel` | The user cancelled; this is a normal branch |
| `requestPayment:fail (xxx)` | Parameter error: check package/paySign/timeStamp |
| `requestPayment:fail:system error` | An anomaly on the WeChat side; you can retry |
| The popup never appears | Field names returned by the backend are wrong, or signType is not RSA |
