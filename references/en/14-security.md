# 14 · Security

> Mini Program code is downloaded to users' phones, so **anything written in the frontend can be read**. The premise of security design is to assume the frontend is completely untrusted.

## I. Client-Side Security

### 1.1 Mini Program packages can be decompiled

- Developer tools / third-party tools can parse `.wxapkg` and obtain the compressed JS.
- Even with "minification + obfuscation", the logic and strings can still be recovered.
- Therefore: **the frontend must not store any secrets**.

### 1.2 Things that must never appear

| Content | Why |
|---|---|
| AppSecret | once leaked, others can impersonate your Mini Program and call all server APIs |
| WeChat Pay APIv3 key | can forge callbacks and decrypt transaction data |
| Merchant private key `apiclient_key.pem` | can initiate refunds on your behalf |
| Database connection string | direct database dump |
| Third-party service SecretKey (OSS, SMS, maps) | fraudulent usage |
| Internal admin console URL + default credentials | direct access to the admin console |
| Test account username and password | reviewers can see it, and so can users |

### 1.3 Storage is not secure

`wx.setStorageSync` data is stored locally and **can be read** (jailbreak/root or debugging tools).

- token can be stored (short-lived, revocable).
- Do not store: passwords, ID card numbers, bank cards, full phone numbers, biometric data.
- Store sensitive data on the server; the frontend stores only reference IDs.

### 1.4 Checklist

- [ ] Search the whole repo for `secret`, `key`, `token`, `password`, `pwd`, and confirm nothing is hardcoded
- [ ] `config/env.js` contains only domains, no keys
- [ ] Disable sourcemaps on upload (`uploadWithSourceMap: false`)
- [ ] Remove `console.log` from production builds (especially those that print user data)
- [ ] No `wx.setEnableDebug({enableDebug: true})`

---

## II. API Security (Most Important)

### 2.1 Authentication

```
Every API that requires identity → parse userId from the token → use it to query data
Never accept userId / openid passed in from the frontend as the basis of identity
```

```js
// ❌ Fatal
app.get('/api/order', (req, res) => {
  const { userId } = req.query           // the frontend can pass any value
  db.query('select * from orders where user_id = ?', [userId])
})

// ✅
app.get('/api/order', auth, (req, res) => {
  const userId = req.user.id             // from the token
  db.query('select * from orders where user_id = ?', [userId])
})
```

### 2.2 Broken Access Control (IDOR)

The most common vulnerability: change the ID in the URL and you can see someone else's data.

```js
// ❌
app.get('/api/order/:id', auth, async (req, res) => {
  const order = await Order.findById(req.params.id)
  res.json(order)          // does not check ownership
})

// ✅
app.get('/api/order/:id', auth, async (req, res) => {
  const order = await Order.findOne({ id: req.params.id, userId: req.user.id })
  if (!order) return res.status(404).json({ code: 404 })
  res.json(order)
})
```

**Every API that queries by ID must include an ownership condition**, including detail, edit, delete, and download.

### 2.3 Signing and Replay Protection

Add signatures for high-value operations (payments, withdrawals, price changes):

```
sign = HMAC-SHA256(method + path + timestamp + nonce + body, serverSecret)
```

Server-side checks:
- timestamp skew < 5 minutes
- `nonce` has not appeared in Redis (TTL 5 minutes)
- signatures match

### 2.4 Rate Limiting

| Dimension | Recommendation |
|---|---|
| Per user per API | 1–10 requests/second |
| Per IP | 100 requests/minute |
| Login API | 5 requests/minute/IP |
| SMS verification code | 1 per 60 seconds, 5 per day |
| Payment order creation | 5 requests/minute/user |

Use Redis counters + a sliding window; return `429` when the limit is exceeded.

### 2.5 Input Validation

```js
// Never trust the frontend
- Type validation (is a number really a number?)
- Range validation (amount > 0 and < upper limit)
- Length validation (prevent very long strings from hammering the database)
- Enum validation (status can only be a whitelisted value)
- Rich-text filtering (prevents XSS; although the Mini Program rendering layer is relatively safe, content stored on the backend may be reused by H5/Official Accounts)
```

### 2.6 Injection

| Type | Protection |
|---|---|
| SQL injection | parameterized queries / ORM, never concatenate strings |
| NoSQL injection | validate types (the `{$ne: null}` attack), forbid passing objects |
| Command injection | don't concatenate shell commands |
| Path traversal | validate file names, forbid `../` |
| Template injection | don't treat user input as a template |

```js
// ❌
db.query(`select * from user where name = '${name}'`)

// ✅
db.query('select * from user where name = ?', [name])
```

Cloud Development database queries are the same: use `db.command` rather than concatenating strings.

---

## III. Data Transmission

- HTTPS everywhere, TLS 1.2+.
- Don't put sensitive information in URL query strings (it ends up in logs and Referer).
- Mask sensitive fields (phone number, ID card) in responses: `138****8888`.
- Add `Cache-Control: no-store` to responses from critical APIs.

---

## IV. Data Storage and Privacy

| Data | Handling |
|---|---|
| Phone number | encrypted at rest (AES), masked for display |
| ID card number | encrypted + minimized; don't retain it if you can avoid it |
| Password | bcrypt/argon2 hash + salt, never plaintext |
| Payment information | don't store card numbers, only the transaction_id returned by WeChat |
| Logs | don't log sensitive fields, or mask them |
| Backups | encrypted, access-controlled |

**Principle of least necessity**: don't collect data just because it "might be useful later".

---

## V. Business Security

| Scenario | Risk | Protection |
|---|---|---|
| Coupons | coupon abuse, duplicate claims | user+activity uniqueness constraint, idempotency, risk control |
| Flash sales | overselling | deduct inventory using atomic operations (Redis/Lua or database row locks) |
| Lucky draws | probability tampering | probabilities live on the server; the frontend only displays them |
| Points | point farming | behavior validation + rate limiting + anomaly detection |
| Payments | price tampering, forged callbacks | amounts determined on the server, callback signature verification |
| Refunds | internal fraud | approval workflow + operation logs |
| Invitations | farming referral rewards | deduplicate by device/phone number, delay the payout |
| Content publishing | prohibited content | `msgSecCheck` + human moderation |

### Idempotency Design (Preventing Duplicate Submissions)

```
Frontend: button loading + request deduplication
Backend: unique key (order number, business number) + state machine
```

```js
// Idempotent order creation
const order = await Order.findOne({ clientToken })
if (order) return order           // already created, return directly
await Order.create({ clientToken, ... })
```

The frontend generates `clientToken` (a UUID) and sends it with the request.

---

## VI. Content Security

| Type | API |
|---|---|
| Text | `msg_sec_check` (synchronous, recommended as mandatory) |
| Image | `media_check_async` (asynchronous) |
| Audio | `media_check_async` |
| Video | `media_check_async` |

Flow: submit → check → pass: publish / review: pending manual review / risky: reject.

**Do not do sensitive-word filtering only on the client** (it can be bypassed); the server must be the backstop.

---

## VII. Code and Dependency Security

- Run `npm audit` / `npm audit fix` regularly.
- Don't use third-party component libraries of unknown origin (they may be phishing packages).
- Third-party SDKs (analytics, maps, push) must be disclosed in the privacy guidelines, and you must confirm their compliance.
- Don't introduce libraries with `eval` / dynamic code execution capabilities.
- Mini Programs **do not support** `eval` or `new Function`, which is a good thing.

---

## VIII. Account and Permission Management

| Role | Permissions |
|---|---|
| Developer | upload code, **should not have** release permission (releases are done by the administrator) |
| Experience member | use the trial version |
| Operations | view data, not code |
| Administrator | everything, two-factor authentication required |

**Practices**:
- Enable "Operation Protection" on the Official Accounts Platform account (sensitive operations require the administrator to scan a QR code).
- Remove members immediately when they leave.
- Rotate AppSecret regularly (after rotation, the server must be updated in sync).
- Production databases should only be accessible from the intranet / bastion host.

---

## IX. Security Testing Checklist (Before Launch)

- [ ] Change the ID in the URL — can you see someone else's data? (Broken access control)
- [ ] Call APIs without logging in — are they rejected? (Authentication)
- [ ] Send huge numbers/negative numbers/special characters — does it error? (Input validation)
- [ ] Submit an order repeatedly — is only one created? (Idempotency)
- [ ] Tamper with the price parameter — does it affect the payment amount? (Business logic)
- [ ] Is the token rejected after it expires? (Session)
- [ ] Upload a non-image file (.php/.js) — is it rejected? (Upload)
- [ ] Upload an oversized file — is it rejected? (Limits)
- [ ] Do API responses include data that shouldn't go to the frontend (e.g. password, session_key)?
- [ ] Do logs contain plaintext phone numbers/ID card numbers?
- [ ] Are there keys in the frontend bundle? (Check by decompiling)
- [ ] Is the content security API integrated? (UGC)

---

## X. Incident Response

After a leak is discovered:

```
1. Reset immediately: AppSecret, payment keys, database passwords, third-party keys
2. Contain: block suspicious IPs, disable affected APIs
3. Assess: scope of impact (how many users, which data)
4. Notify: as required by law, personal information leaks must be reported to users and to regulators
5. Review: how they got in, how to prevent it from happening again
6. Preserve evidence: logs, timeline
```

**Prepare in advance**: key rotation procedures, emergency contacts, alert channels.

---

## XI. Common Misconceptions

| Misconception | Reality |
|---|---|
| "Users can't see the Mini Program code" | It can be decompiled |
| "Only I can read storage" | Local data can be read |
| "Frontend validation is enough" | The frontend can be bypassed; the backend must validate |
| "It's secure because we use HTTPS" | It only prevents eavesdropping in transit, not broken access control |
| "Nobody knows the API" | One packet capture and they know |
| "Just encrypt the userId" | Encryption is not authentication |
| "Nobody attacks small projects" | Automated scanners cover the entire internet |
