# 07 · Cloud Development (CloudBase)

## 1. What Is Cloud Development

WeChat's official serverless backend, consisting of four core services:

| Capability | Description | Alternative |
|---|---|---|
| Cloud function | Node.js functions running in the cloud | Self-hosted backend APIs |
| Database | Document-oriented (MongoDB-like) | MySQL / MongoDB |
| Storage | Object storage + CDN | OSS / COS |
| Cloud Call | Call WeChat OpenAPIs without access_token | Self-managed access_token |

Plus extended capabilities: CloudRun (running Docker containers), static hosting, timer triggers, and HTTP access service.

**Core advantages**: no authentication setup (get openid directly inside a cloud function), no domain configuration, no filing, and no operations overhead.

---

## 2. Activation and Initialization

1. Select "Cloud Development" when creating a new project in the developer tools, or click "Cloud Development" in the upper-left corner of the tools for an existing project.
2. After activation you get an **environment ID** (e.g. `prod-1g2h3j4k`).
3. Initialize in `app.js`:

```js
App({
  onLaunch() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
      return
    }
    wx.cloud.init({
      env: 'prod-1g2h3j4k',    // environment ID; omit to use the default environment
      traceUser: true           // record visiting users in the user management panel
    })
  }
})
```

**Multiple environments**: create one environment each for development/testing/production, and use `config/env.js` to switch `env` based on `envVersion`.

```js
const { miniProgram } = wx.getAccountInfoSync()
const envMap = { develop: 'dev-xxx', trial: 'test-xxx', release: 'prod-xxx' }
wx.cloud.init({ env: envMap[miniProgram.envVersion] || 'dev-xxx' })
```

---

## 3. Cloud Functions

### 3.1 Directory Structure

```
cloudfunctions/
├── login/
│   ├── index.js
│   ├── package.json
│   └── config.json (optional, for permissions)
└── createOrder/
```

In `project.config.json`, `cloudfunctionRoot: "cloudfunctions/"`.

### 3.2 Basic Syntax

```js
// cloudfunctions/login/index.js
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event, context) => {
  const { OPENID, APPID, UNIONID } = cloud.getWXContext()
  return {
    openid: OPENID,
    appid: APPID,
    unionid: UNIONID,
    event   // parameters passed from the client
  }
}
```

**`cloud.getWXContext()` is the biggest value of Cloud Development**: openid is injected by WeChat and cannot be forged by the client. For every API that requires identity, use it directly and never trust an openid sent by the frontend.

### 3.3 Client Calls

```js
const { result } = await wx.cloud.callFunction({
  name: 'login',
  data: { foo: 'bar' }
})
```

`callFunction` returns `{ result, errMsg, requestID }`. When a cloud function throws an error, the client enters `fail`.

### 3.4 Pitfalls of Cloud Functions

| Pitfall | Description |
|---|---|
| Slow cold start | First call takes 1–3 seconds; use a timer trigger to warm it up |
| Timeout | Default 3 seconds, maximum 60 seconds (adjustable in the console); split long tasks |
| Memory | Default 256MB, adjustable |
| Can't access the public internet over HTTP? | It can (cloud functions have outbound internet access), but mind the allowlist |
| `wx-server-sdk` version | Each function has its own `package.json`; remember to upload dependencies |
| Local debugging | The tools support local cloud function debugging, but environment variables differ from production |
| Return value size | Keep it < 1MB; paginate large results |
| Concurrency | The default concurrency limit is low; request a quota increase for high concurrency |

### 3.5 Timer Triggers

`cloudfunctions/task/config.json`:

```json
{
  "triggers": [
    {
      "name": "dailyReport",
      "type": "timer",
      "config": "0 0 9 * * * *"
    }
  ]
}
```

7-field cron: `秒 分 时 日 月 周 年`.

---

## 4. Database

### 4.1 Direct Client Access (requires permissions)

```js
const db = wx.cloud.database()
const _ = db.command

// Query
const { data } = await db.collection('goods')
  .where({ status: 1, price: _.gt(100) })
  .orderBy('createdAt', 'desc')
  .skip(0).limit(20)
  .get()

// Add
await db.collection('cart').add({ data: { goodsId, count: 1, createdAt: new Date() } })

// Update
await db.collection('cart').doc(id).update({ data: { count: 2 } })

// Delete
await db.collection('cart').doc(id).remove()
```

### 4.2 Permission Modes (critical)

| Mode | Who can read/write |
|---|---|
| Creator only | Only records whose `_openid` matches |
| Everyone can read, only creator can write | Reads open, writes restricted |
| Admin only | Completely inaccessible to the client; only cloud functions can access |
| Everyone can read, everyone can write | ⚠️ Dangerous, for testing only |
| Custom security rules | Fine-grained control with expressions |

**Principles**:
- Public data such as products and articles: readable by everyone, writable only by admins.
- Orders, shopping carts, user profiles: creator-only read/write, or admin-only read/write.
- Write operations involving money, inventory, or permissions: **always go through a cloud function**; the client must not write directly.

### 4.3 Custom Security Rules

```json
{
  "read": "doc.status == 1",
  "write": "doc._openid == auth.openid"
}
```

```json
{
  "read": true,
  "write": "auth.openid == doc.authorId && get('database.user.' + auth.openid).isAdmin == true"
}
```

Rules have limited capabilities (no cross-collection joins, no calling functions); for complex logic, still write a cloud function.

### 4.4 Cloud Functions Accessing the Database (admin privileges)

```js
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext()
  // Cloud functions are not restricted by security rules (equivalent to an admin)
  const res = await db.collection('orders')
    .where({ openid: OPENID, status: 'paid' })
    .get()
  return res.data
}
```

### 4.5 Aggregation Queries

```js
const res = await db.collection('orders').aggregate()
  .match({ status: 'paid' })
  .group({ _id: '$goodsId', total: $.sum('$amount'), count: $.sum(1) })
  .sort({ total: -1 })
  .limit(10)
  .end()
```

Aggregation is used for statistics, rankings, and joins (`lookup`).

### 4.6 Indexes

Console → Database → Collection → Index Management. **Indexes you must add**:

- High-frequency query fields (`_openid`, `status`, `createdAt`)
- Sort fields
- Composite indexes for combined queries

Without indexes, queries **time out** on large datasets (default 5 seconds).

### 4.7 Database Limits

| Item | Limit |
|---|---|
| Records returned per query | 20 by default (client), maximum 100 (1000 for cloud functions) |
| Single document size | 16MB |
| Number of collections | No hard limit, but too many make administration harder |
| Transactions | Supported (`db.startTransaction()` in cloud functions), up to 100 operations |
| Realtime data push | `collection.watch()`, suitable for chat/collaboration |

Realtime push example:

```js
const watcher = db.collection('messages')
  .where({ roomId })
  .watch({
    onChange: (snapshot) => { console.log(snapshot.docs) },
    onError: (err) => {}
  })

// When the page unloads
watcher.close()
```

---

## 5. Storage

```js
// Upload
const { fileID } = await wx.cloud.uploadFile({
  cloudPath: `avatars/${openid}_${Date.now()}.png`,
  filePath: tempFilePath
})

// Exchange for a temporary access URL (valid for 2 hours)
const { fileList } = await wx.cloud.getTempFileURL({ fileList: [fileID] })

// Download
await wx.cloud.downloadFile({ fileID })   // → tempFilePath

// Delete (the client can only delete files it uploaded)
await wx.cloud.deleteFile({ fileList: [fileID] })
```

**Key points**:
- A `fileID` looks like `cloud://prod-xxx.7072-prod-xxx-xxx/avatars/a.png` and can be passed directly to `<image src="{{fileID}}">` (cloud file IDs support direct reads).
- Cloud Storage files are **publicly readable by default** (anyone who knows the fileID can access them). Sensitive files should use private permissions or signed URLs generated by a cloud function.
- Image processing: the CDN supports parameters such as `?imageView2/2/w/200` for compression (Tencent Cloud Data Processing / CI).

---

## 6. Cloud Call (no access_token)

```js
// Inside a cloud function
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

// Send a subscription message
await cloud.openapi.subscribeMessage.send({
  touser: OPENID,
  templateId: 'xxx',
  page: 'pages/index/index',
  data: { thing1: { value: '订单已发货' } }
})

// Content security
const check = await cloud.openapi.security.msgSecCheck({
  content: '要检测的文本',
  version: 2,
  scene: 2,
  openid: OPENID
})

// Get phone number
const phone = await cloud.openapi.phonenumber.getPhoneNumber({ code })
```

Advantages of Cloud Call: **you don't have to maintain access_token yourself** (managing it yourself means handling caching, expiry, concurrent refreshes, and IP allowlists).

You need to declare permissions in the cloud function's `config.json`:

```json
{
  "permissions": {
    "openapi": ["subscribeMessage.send", "security.msgSecCheck", "phonenumber.getPhoneNumber"]
  }
}
```

---

## 7. CloudRun (Cloud Hosting)

Run Docker containers; suitable when you already have backend code.

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 80
CMD ["node", "server.js"]
```

Workflow: Console → CloudRun → New service → Upload code/image → Configure port → Release.

Pros: no domain, no filing, no operations overhead, automatic scaling.
Cons: cold starts, billed per instance, debugging is not as convenient as local.

---

## 8. Billing (don't fall into the traps)

Since 2020, Cloud Development no longer offers a free tier (the basic edition has a limited free quota). Billing is mainly based on:

- Cloud function invocations and resource usage (GBs)
- Database reads/writes and storage
- Storage capacity and CDN traffic
- CloudRun instance hours

**Ways to save money**:

- Add indexes and `limit` to database queries
- Serve images via CDN or an external OSS; don't put everything in Cloud Storage
- Reduce the frequency of scheduled tasks
- Return small payloads from cloud functions; avoid large JSON
- Monitor usage and set budget alerts

**Must do before launch**: estimate daily active users × requests per user and calculate the monthly cost against the pricing table. Many Mini Programs find that "three days after launch, the bill exceeds expectations."

---

## 9. Cloud Development vs. Self-Hosted: Decision Table

| Dimension | Cloud Development | Self-hosted |
|---|---|---|
| Time to get started | Very fast (half a day) | Slow (1–2 weeks) |
| Authentication included | ✅ `getWXContext` | ❌ implement code2session yourself |
| No domain/filing needed | ✅ | ❌ both needed |
| Complex queries | ❌ weak (document-oriented) | ✅ SQL |
| Transactions/consistency | Limited | ✅ strong |
| Migration cost | High (vendor lock-in) | Low |
| Cost predictability | Poor (pay-as-you-go) | Good (fixed) |
| Operations | None | Required |
| Suitable scale | Small to medium | Large |

**Recommendation**: validate your MVP with Cloud Development, then gradually migrate to self-hosting once daily orders/DAU grow. When migrating, abstract the data access layer well (a `services/` layer) so pages don't call `wx.cloud` directly.

**Architecture advice**: even if you start with Cloud Development, wrap cloud function calls in `services/`:

```js
// services/order.js
const call = (name, data) => wx.cloud.callFunction({ name, data }).then(r => r.result)

module.exports = {
  create: (data) => call('createOrder', data),
  list: (params) => call('listOrders', params)
}
```

In the future, switching backends only requires changing this layer.

---

## 10. Common Cloud Development Pitfalls

| Pitfall | Cause | Fix |
|---|---|---|
| `cloud.init` error | Base library < 2.2.3 / not activated | Upgrade the base library and activate an environment |
| Cloud function 404 | Function not uploaded / wrong environment ID | Right-click "Upload and deploy" |
| Cloud function timeout | Default 3 seconds | Raise it in the console, or split the task |
| `permission denied` | Database permission mode restriction | Change permissions or go through a cloud function |
| Data missing but visible in the console | "Creator only" permission mode + `_openid` doesn't match | Confirm data ownership |
| Image upload 403 | Storage permissions/security rules | Check the storage permission configuration |
| Everything 404 after switching environments | `env` hard-coded to the old environment | Switch dynamically with envMap |
| Local debugging works but production errors | Dependencies not installed / missing environment variables | Upload dependencies and configure environment variables |
| Bill spike | Infinite loop calling cloud functions / full table scan without indexes | Check invocation logs and add indexes |
| Client can't get `getWXContext` | Only available inside cloud functions | Use `wx.cloud.callFunction` on the frontend |
