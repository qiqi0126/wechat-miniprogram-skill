# 微信支付（前端完整调用）

> 前端只负责「拿后端签好的参数 → 调起 → 轮询结果」。金额、openid、商品都由后端决定。

## page.js

```js
const orderApi = require('../../services/order')

Page({
  data: {
    paying: false,
    orderNo: ''
  },

  async onPay() {
    if (this.data.paying) return          // 防重复点击
    this.setData({ paying: true })

    try {
      // 1) 后端下单，返回 wx.requestPayment 所需参数
      const params = await orderApi.create({
        goodsId: this.data.goodsId,
        count: 1
      })
      // params: { orderNo, timeStamp, nonceStr, package, signType, paySign }

      this.setData({ orderNo: params.orderNo })

      // 2) 调起支付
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

      // 3) 支付动作完成 ≠ 到账，必须查后端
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

## 后端返回格式（约定）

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

## 必须做对的事

| 事项 | 说明 |
|---|---|
| `package` 格式 | 必须 `prepay_id=xxx`，少 `prepay_id=` 会 `fail` |
| `signType` | APIv3 用 `RSA`（不是 `MD5`/`HMAC-SHA256`） |
| 金额单位 | 全链路用**分** |
| 支付后确认 | 轮询后端订单状态，不信任 `success` |
| 重复点击 | `paying` 锁 |
| 回调 | 后端必须验签 + 幂等（见 `references/08-微信支付.md`） |
| 取消分支 | `errMsg` 含 `cancel`，不要弹「支付失败」 |

## 常见 fail 排查

| errMsg | 原因 |
|---|---|
| `requestPayment:fail cancel` | 用户取消，正常分支 |
| `requestPayment:fail (xxx)` | 参数错误：检查 package/paySign/timeStamp |
| `requestPayment:fail:system error` | 微信侧异常，可重试 |
| 一直不弹窗 | 后端返回的字段名错了，或 signType 不是 RSA |
