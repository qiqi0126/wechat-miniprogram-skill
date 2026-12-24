# 08 · WeChat Pay

## 1. Prerequisites (all required)

| Prerequisite | Description |
|---|---|
| Enterprise/organization entity | Individual entities **cannot** activate WeChat Pay |
| WeChat verification completed | 300 CNY/year |
| WeChat Pay merchant ID (mchid) | Apply at [pay.weixin.qq.com](https://pay.weixin.qq.com); takes 1–5 business days |
| Mini Program linked to merchant ID | Merchant platform → Product Center → AppID Account Management → Link Mini Program AppID, then confirm in the Mini Program admin console |
| Filing completed | Unfiled Mini Programs cannot be published, and filing also affects payment activation |
| APIv3 key | Merchant platform → Account Center → API Security → Set APIv3 key (32 characters) |
| Merchant API certificate | `apiclient_key.pem` + `apiclient_cert.pem`, used for request signing |
| Payment callback domain | Must be HTTPS, publicly accessible, with no port |

**Note**: WeChat Pay APIs come in **v2 (no longer maintained / being phased out) and v3 (the current standard)**. All new integrations must use **APIv3**.

---

## 2. End-to-End Payment Flow

```
Mini Program                 Merchant backend             WeChat Pay
  |                             |                            |
  |-- Select item, tap Pay ---->|                            |
  |                             |-- Create order (local) --->|
  |                             |-- POST /v3/pay/transactions/jsapi
  |                             |   (sign with merchant private key) ->|
  |                             |<-- prepay_id ---------------|
  |                             |-- Sign Mini Program payment params with merchant private key |
  |<-- timeStamp/nonceStr/package/paySign --------------------|
  |-- wx.requestPayment() ---------------------------------------------->|
  |<-- User enters password/fingerprint --------------------------------|
  |<-- success/fail ---------------------------------------------------|
  |                             |<-- Payment result callback (async) ---|
  |                             |-- Verify signature + decrypt + idempotently update order |
  |-- Query order status ------>|                            |
```

**Iron rules**:
1. **The amount, product, and openid are all determined by the backend**; the frontend only sends the product ID and quantity.
2. **The payment result is authoritative only from the backend callback**; `wx.requestPayment` success only means the user completed the payment action, not that funds have arrived.
3. **Callbacks must verify signatures and be idempotent**; WeChat retries (up to 8 times, with increasing intervals).
4. **`out_trade_no` must be globally unique**; the same order number cannot be used to place a duplicate order.

---

## 3. Backend: JSAPI Order Placement

```
POST https://api.mch.weixin.qq.com/v3/pay/transactions/jsapi
Authorization: WECHATPAY2-SHA256-RSA2048 mchid="1900000001",nonce_str="...",signature="...",timestamp="...",serial_no="..."
Content-Type: application/json

{
  "appid": "wx1234567890abcdef",
  "mchid": "1900000001",
  "description": "商品名称（不超过 127 字）",
  "out_trade_no": "ORDER_20261212_0001",
  "notify_url": "https://api.example.com/pay/notify",
  "amount": { "total": 100, "currency": "CNY" },
  "payer": { "openid": "oXXXXxx" },
  "attach": "自定义透传字段（回调原样返回）",
  "time_expire": "2026-12-12T18:00:00+08:00"
}
```

Returns:

```json
{ "prepay_id": "wx261234567890abcdef" }
```

### 3.1 Signing (v3)

```
signature string = HTTP method\nURL\ntimestamp\nnonce string\nrequest body\n
signature = Base64(RSA-SHA256(signature string, merchant private key))
```

Node.js example:

```js
const crypto = require('crypto')
const fs = require('fs')

const privateKey = fs.readFileSync('./certs/apiclient_key.pem', 'utf8')

function sign(message) {
  return crypto.createSign('RSA-SHA256').update(message).sign(privateKey, 'base64')
}

function buildAuthHeader({ method, url, body, mchid, serialNo }) {
  const timestamp = Math.floor(Date.now() / 1000).toString()
  const nonceStr = crypto.randomBytes(16).toString('hex')
  const message = `${method}\n${url}\n${timestamp}\n${nonceStr}\n${body}\n`
  const signature = sign(message)
  return `WECHATPAY2-SHA256-RSA2048 mchid="${mchid}",nonce_str="${nonceStr}",signature="${signature}",timestamp="${timestamp}",serial_no="${serialNo}"`
}
```

Java / Go / PHP all have official SDKs; **prefer the official SDK** and don't implement signing yourself.

### 3.2 Generate Parameters for the Mini Program to Invoke Payment

```
paySign signature string = appId\n timeStamp\n nonceStr\n package\n
(Note: this uses the same merchant private key, with signType = "RSA")
```

```js
function buildPayParams({ appid, prepayId, privateKey }) {
  const timeStamp = Math.floor(Date.now() / 1000).toString()
  const nonceStr = crypto.randomBytes(16).toString('hex')
  const pkg = `prepay_id=${prepayId}`
  const message = `${appid}\n${timeStamp}\n${nonceStr}\n${pkg}\n`
  const paySign = crypto.createSign('RSA-SHA256').update(message).sign(privateKey, 'base64')
  return { timeStamp, nonceStr, package: pkg, signType: 'RSA', paySign }
}
```

Return to the frontend:

```json
{ "timeStamp": "1765521600", "nonceStr": "abc", "package": "prepay_id=wx...", "signType": "RSA", "paySign": "xxx" }
```

---

## 4. Frontend: Invoking Payment

```xml
<button bindtap="onPay" loading="{{paying}}" disabled="{{paying}}">立即支付 ¥{{amount}}</button>
```

```js
async onPay() {
  if (this.data.paying) return
  this.setData({ paying: true })

  try {
    // 1. Place the order on the backend and get payment parameters
    const params = await orderApi.create({ goodsId, count })

    // 2. Invoke payment
    await new Promise((resolve, reject) => {
      wx.requestPayment({
        timeStamp: params.timeStamp,
        nonceStr: params.nonceStr,
        package: params.package,
        signType: params.signType,
        paySign: params.paySign,
        success: resolve,
        fail: reject
      })
    })

    // 3. Payment action completed; confirm with the backend (poll or query directly)
    await this.pollOrderStatus(params.orderNo)

  } catch (e) {
    if (String(e.errMsg || '').includes('cancel')) {
      wx.showToast({ title: '已取消支付', icon: 'none' })
    } else {
      wx.showToast({ title: '支付失败，请重试', icon: 'none' })
    }
  } finally {
    this.setData({ paying: false })
  }
},

async pollOrderStatus(orderNo) {
  for (let i = 0; i < 10; i++) {
    const { status } = await orderApi.query(orderNo)
    if (status === 'paid') {
      wx.redirectTo({ url: `/pages/result/index?orderNo=${orderNo}&status=success` })
      return
    }
    await new Promise(r => setTimeout(r, 800))
  }
  // Fallback: tell the user to check later so they don't think they weren't charged
  wx.redirectTo({ url: `/pages/result/index?orderNo=${orderNo}&status=pending` })
}
```

**Note**: Don't ship goods directly inside the `success` callback of `wx.requestPayment`; you must query the backend.

---

## 5. Payment Callback

WeChat sends a POST to `notify_url`:

```json
{
  "id": "EV-20261212120000-xxx",
  "create_time": "2026-12-12T12:00:00+08:00",
  "event_type": "TRANSACTION.SUCCESS",
  "resource_type": "encrypt-resource",
  "resource": {
    "algorithm": "AEAD_AES_256_GCM",
    "ciphertext": "...",
    "associated_data": "transaction",
    "original_type": "transaction",
    "nonce": "..."
  },
  "summary": "支付成功"
}
```

Processing steps:

1. **Verify the signature**: use the WeChat Pay platform certificate (or platform public key) to verify headers such as `Wechatpay-Signature`.
2. **Decrypt** `resource`: AES-256-GCM, with the APIv3 key as the key.
3. Verify that `appid`, `mchid`, and `amount.total` match the local order.
4. **Idempotency**: lock by `out_trade_no`; if it has already been processed, return success immediately.
5. Update the order status, ship goods, and send subscription messages.
6. Return HTTP 200 with body `{"code":"SUCCESS","message":"成功"}`.

Node.js decryption example:

```js
const crypto = require('crypto')

function decryptResource(resource, apiV3Key) {
  const { ciphertext, nonce, associated_data } = resource
  const buf = Buffer.from(ciphertext, 'base64')
  const authTag = buf.subarray(buf.length - 16)
  const data = buf.subarray(0, buf.length - 16)
  const decipher = crypto.createDecipheriv('aes-256-gcm', apiV3Key, nonce)
  decipher.setAuthTag(authTag)
  decipher.setAAD(Buffer.from(associated_data))
  const decoded = Buffer.concat([decipher.update(data), decipher.final()])
  return JSON.parse(decoded.toString('utf8'))
}
```

**Handling callback signature verification failures**: return 4xx/5xx directly to let WeChat retry; but log the failure first for troubleshooting (common causes: platform certificate not updated, time zone, body rewritten by the framework).

---

## 6. Other Common APIs (v3)

| Purpose | API |
|---|---|
| Query order | `GET /v3/pay/transactions/out-trade-no/{out_trade_no}?mchid=` |
| Close order | `POST /v3/pay/transactions/out-trade-no/{out_trade_no}/close` |
| Apply for refund | `POST /v3/refund/domestic/refunds` |
| Query refund | `GET /v3/refund/domestic/refunds/{out_refund_no}` |
| Download reconciliation statement | `GET /v3/bill/tradebill?bill_date=&bill_type=ALL` |
| Apply for trade bill | `GET /v3/bill/tradebill?bill_date=2026-12-11` |
| Profit sharing | `/v3/profitsharing/orders` |
| Redeem coupon | `/v3/marketing/...` |

### Refund Key Points

- Refund amount ≤ order amount; partial refunds are allowed multiple times.
- Refunds are **asynchronous**; handle the refund callback or poll actively.
- Refund reason and refund number are required.
- Refunds go back to the original payment method; funds arrive in 1–3 business days.

---

## 7. Virtual Payments and iOS

**iOS restriction**: On iOS, WeChat Pay cannot be used to buy **virtual goods** (memberships, courses, coins, unlocked content). This is Apple policy; WeChat only enforces it.

How to handle it:
1. Use the "Mini Program Virtual Payment" capability (requires an application; the platform takes a commission).
2. On iOS, direct users to H5/App to complete payment (risky; review may reject it).
3. Turn virtual goods into "physical gifts" or services (e.g., offline services, physical goods), which is compliant.

**Review checks**: whether WeChat Pay is used on iOS to buy virtual content. If found, it is rejected; in severe cases, payment capability is banned.

---

## 8. Shipping Information Management (mandatory for transaction Mini Programs)

Since 2023, Mini Programs involving physical-goods transactions must integrate the "Shipping Information Management Service" and sync shipping status to WeChat; otherwise payment capability and search exposure will be affected.

- Entry: Mini Program admin console → Transaction Component / Shipping Information Management.
- After shipping, call the API to report the tracking number.
- Without integration, a "payment restricted" notice may appear.

For specifics, refer to the official announcement: https://developers.weixin.qq.com/miniprogram/dev/platform-capabilities/business-capabilities/ministore/minishopopencomponent2/ (Transaction Component documentation)

---

## 9. Common Error Codes

| Error code | Meaning | Handling |
|---|---|---|
| `SIGN_ERROR` | Signature error | Check signature string concatenation (especially the trailing `\n`), private key, serial_no |
| `PARAM_ERROR` | Parameter error | Amount unit is **fen** (cents); required fields missing |
| `APPID_MCHID_NOT_MATCH` | AppID does not match merchant ID | Link them on the merchant platform |
| `OUT_TRADE_NO_USED` | Duplicate merchant order number | Use a new order number or query the order first |
| `ORDERPAID` | Order already paid | Don't pay again; query the order |
| `ORDERCLOSED` | Order closed | Place a new order |
| `NOT_ENOUGH` | Insufficient balance | User side |
| `PAY_FAIL` / `USERPAYING` | Payment failed / user paying | Poll order status |
| `INVALID_REQUEST` | Parameter or format issue | Check the returned detail |
| `NO_AUTH` | No permission | API not activated/applied for |
| `FREQUENCY_LIMITED` | Rate limited | Retry with backoff |

Frontend `wx.requestPayment` fail values:

| errMsg | Meaning |
|---|---|
| `requestPayment:fail cancel` | User cancelled |
| `requestPayment:fail (xxx)` | Parameter error (usually paySign/package) |
| `requestPayment:fail system error` | WeChat-side error; retry |

---

## 10. Payment Security Checklist

- [ ] Amounts are calculated only on the backend; never trust amounts sent by the frontend
- [ ] `openid` is taken from the token by the backend; never trust the frontend
- [ ] Validate product status, inventory, and purchase limits before creating an order
- [ ] `out_trade_no` is unique and traceable (prefixing with a business identifier is recommended)
- [ ] Callback: verify signature + decrypt + validate amount/merchant ID + idempotency
- [ ] The merchant private key and APIv3 key live only on the server and never enter the code repository
- [ ] Add an IP allowlist or signature verification to the payment callback endpoint (signature verification alone is sufficient)
- [ ] Strict order state machine (pending payment → paid → shipped → completed / refunded)
- [ ] Reconcile regularly (download bills and compare against local orders)
- [ ] Minimize refund permissions and keep an audit trail of operations

---

## 11. Reconciliation and Financial Loss Prevention

| Measure | Frequency | Purpose |
|---|---|---|
| Download transaction bills and compare | Daily | Detect missing or duplicate orders |
| Callback failure alerts | Real-time | Alert immediately on callback 5xx |
| Auto-close timed-out orders | Scheduled | Prevent inventory from being held |
| Payment success rate monitoring | Real-time | A sudden drop indicates a fault |
| Refund approval workflow | Per transaction | Prevent internal fraud |
| Abnormal amount alerts | Real-time | Single transaction above threshold |

**Typical causes of missing orders**: callback URL returns 502, signature verification fails and returns non-200, callback processing times out (>5s), idempotency lock not released. All of these must be visible in monitoring.

---

## 12. Testing

- WeChat Pay **has no sandbox environment** (v3 has removed the sandbox). Testing with **real small-amount payments** (CNY 0.01) is the most reliable.
- You can configure a "test account allowlist" on the merchant platform so that only allowlisted users can pay.
- Refunds can also be tested with a CNY 0.01 order.
- Before launch, you must run the full flow with a **real account + real device**: order → pay → callback → ship → refund.

---

## 13. Common Pitfalls

| Pitfall | Cause | Fix |
|---|---|---|
| `requestPayment:fail` with no details | Invalid parameter format | Check that `package` is `prepay_id=xxx` and `signType` is `RSA` |
| Payment succeeds but the order doesn't change | Callback not received | Check that notify_url is publicly reachable, HTTPS, and returns 200 |
| Callback processed repeatedly | No idempotency | Lock by out_trade_no |
| Amount off by 100x | Wrong unit (yuan vs. fen) | Use fen throughout the flow |
| Can't pay in the test environment | Production merchant ID used with a test domain | Configure the test allowlist or use a separate merchant ID |
| iOS review rejected | WeChat Pay used for virtual goods | Switch to virtual payments or change the product form |
| Refund fails | Past the refund deadline (1 year) / amount exceeds limit | Query the order to confirm |
| Signature always wrong | Private key format (PKCS1 vs PKCS8) / line breaks | Use the official SDK |
| Profit sharing fails | Profit-sharing receiver not added | Call the add-receiver API first |
| Blank screen after payment | Heavy work done synchronously in the payment callback | Process asynchronously and return 200 quickly |
