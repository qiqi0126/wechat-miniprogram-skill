# 12 · Monetization and Growth

## 1. Monetization Methods Overview

| Method | Threshold | Revenue model | Suitable for |
|---|---|---|---|
| Traffic Master ads | Cumulative unique visitors ≥ 1000 | Billed by impression/click | Tools, content, traffic-driven apps |
| Self-operated e-commerce | Company + payment | Product margin | Sellers with supply |
| WeChat Store / Mini Program Transaction Component | Company | Commission / self-operated | Platforms, brands |
| Virtual payment | Application required | Paid content | Memberships, courses, tool benefits |
| Membership/subscription | Payment + product design | Recurring revenue | SaaS-style tools |
| Service booking/offline visits | Payment | Service fee | Offline services |
| Mini Program redirects for traffic | — | Ads/commission (watch compliance) | Content distribution |

**For individual entities there is basically only one path: Traffic Master.** If you want to commercialize, use a company entity.

---

## 2. Traffic Master (Ads)

### 2.1 Activation Requirements

- Mini Program cumulative unique visitors (UV) ≥ 1000 (subject to what the official admin console shows)
- No serious violations
- Individual entities can also activate it

Entry: Mini Program admin console → Traffic Master → Activate → bind settlement information (corporate/individual bank card; individuals need tax information).

### 2.2 Ad Types

| Type | Description | Revenue | UX impact |
|---|---|---|---|
| **Banner** | Fixed bar at the bottom of the page | Low | Medium |
| **Rewarded video ad** | Watch a 15–30s video for a benefit | **High** | User-initiated, acceptable |
| **Interstitial** | Pops up on page transition | Medium | High |
| **Video pre-roll** | Pre-roll before a video | Medium | Medium |
| **Native template** | Ad card blended into a list | Medium | Low |
| **Grid ad** | Nine-grid style | Low | Medium |
| **Splash ad** | Shown at launch | Medium | High |
| **Task ad** | Complete ad tasks to earn points | High | Requires design |

### 2.3 Code Integration

```xml
<!-- banner -->
<ad unit-id="adunit-xxxxxxxxxxxx" ad-type="banner" ad-theme="white"
    binderror="onAdError"></ad>

<!-- Native template -->
<ad-custom unit-id="adunit-xxxxxxxxxxxx" binderror="onAdError"></ad-custom>

<!-- Video pre-roll -->
<ad unit-id="adunit-xxxxxxxxxxxx" ad-type="video" ad-theme="black"></ad>
```

```xml
<!-- Grid ad -->
<ad unit-id="adunit-xxxx" ad-type="grid" grid-openscreen="{{ true }}"></ad>
```

### 2.4 Rewarded Video (Highest Revenue)

```js
let videoAd = null

function initRewardedVideo() {
  if (!wx.createRewardedVideoAd) return
  videoAd = wx.createRewardedVideoAd({ adUnitId: 'adunit-xxxx' })

  videoAd.onError((err) => {
    console.error('激励视频错误', err)
    // Common: 1000 backend error, 1002 no suitable ad, 1004 no ad
  })

  videoAd.onClose((res) => {
    // res.isEnded is true only when the user watched the video to the end; grant the reward only then
    if (res && res.isEnded) {
      grantReward()
    } else {
      wx.showToast({ title: '需看完视频才能领取', icon: 'none' })
    }
  })
}

async function showRewardedVideo() {
  if (!videoAd) return fallback()
  try {
    await videoAd.show()
  } catch (e) {
    // Failed to load; reload and then show
    await videoAd.load()
    await videoAd.show()
  }
}
```

**Key points**:
- Rewarded video ads must be **actively triggered by the user**; they must not pop up automatically.
- Reward granting is based on `isEnded === true`; the backend must prevent abuse.
- Ad unit IDs are created under "Traffic Master → Ad Unit Management"; one ID per type.

### 2.5 Ad Compliance (Red Lines)

| Violation | Consequence |
|---|---|
| Inducing ad clicks ("Click the ad to continue") | Traffic Master account banned |
| Confusing ads with content (pretending to be a button) | Same as above |
| Blocking core functionality | Same as above |
| Self-clicking/click fraud | Account ban + deductions |
| Inserting ads in payment/login flows | Rejected |

**Principles**: ads must not block core functionality, must be closable, and must be clearly labeled.

### 2.6 eCPM Optimization

- Place ad units where **users spend more time** (result pages, bottom of lists).
- Rewards for rewarded video should be **valuable but not excessive** (e.g. 3 free uses per day).
- Don't stack 3 ads on one page; eCPM actually drops.
- Provide fallback UI when an ad fails to load; don't leave blank space.

---

## 3. E-commerce and Transactions

### 3.1 Self-operated E-commerce

Must-have:
- Company entity + WeChat Pay
- Products/orders/inventory/shipping/after-sales
- Shipping information management (sync logistics)
- Customer service
- 7-day no-reason returns (statutory)

**Review focus**: are there real products, can orders be placed, can refunds be processed, is there customer service.

### 3.2 WeChat Store (Mini Program Transaction Component)

Standardized store capabilities provided by the platform; products can be searched/recommended within the WeChat ecosystem.

- Entry: Mini Program admin console → Mini Program Transaction Component / WeChat Store
- Advantages: some capabilities need no development; can enter the "Channels Store" system
- Limitations: restricted categories, qualifications required, commission

Suitable for merchants without in-house e-commerce capabilities.

### 3.3 Virtual Payment

Used for **virtual goods** such as memberships, courses, and content unlocks.

- Requires an application to activate
- **iOS must use virtual payment** (WeChat Pay cannot be used), platform takes a commission
- Android can use WeChat Pay
- Content must be deliverable and refundable

### 3.4 Pricing and Conversion

| Tactic | Description |
|---|---|
| First-order discount | Most effective for acquisition |
| Limited-time discount | Creates urgency |
| Spend-and-save | Raises average order value |
| Group buy | Acquisition + sharing (must not be forced sharing like "invite N people to use") |
| Membership card | Increases repeat purchases |
| Coupons | Win-back |

**Compliance note**: if group buying or bargaining requires sharing to be used, it counts as inducing sharing and will be penalized. Change it to "sharing can speed it up, but it can also be completed without sharing".

---

## 4. Growth Tactics (Compliant)

### 4.1 Sharing (Most Core)

```js
onShareAppMessage() {
  return {
    title: `我在用「XX」记录每日读书，一起来`,   // Concrete value; don't write "Come and play"
    path: '/pages/index/index?from=share&uid=123',
    imageUrl: '/static/share.png'                 // 5:4, 500x400
  }
}
```

Optimization points:
- A specific, scenario-based title can double the click-through rate.
- Share images must **carry information** (not just a logo).
- Put channel parameters in `path` so sources can be tracked.
- After sharing, the landing page must match the shared content (otherwise users leave immediately).

### 4.2 Mini Program Code / Sun Code

```js
// Generate server-side via API
// POST https://api.weixin.qq.com/wxa/getwxacodeunlimit?access_token=
// body: { scene: "uid=123&from=poster", page: "pages/index/index", width: 430 }
```

Uses: offline materials, posters, channel promotion, one code for multiple purposes (the `scene` parameter).

**Note**: `scene` is at most 32 visible characters and arrives in `onLoad(options.scene)` (requires `decodeURIComponent`).

```js
onLoad(options) {
  if (options.scene) {
    const scene = decodeURIComponent(options.scene)  // "uid=123&from=poster"
    // Parse it yourself
  }
}
```

### 4.3 Subscription Messages (Win-back)

```js
// When the user taps "Subscribe to reminders"
wx.requestSubscribeMessage({
  tmplIds: ['TMPL_ID_1'],
  success: (res) => {
    if (res['TMPL_ID_1'] === 'accept') {
      // Notify the backend to record: the user accepted this template
      api.saveSubscribe({ tmplId: 'TMPL_ID_1' })
    }
  }
})
```

Rules:
- One-time subscription: after the user agrees once, only one message can be sent.
- Long-term subscription: only specific industries (government, healthcare, transportation, etc.) can apply.
- Templates are selected under "Subscription Messages" in the admin console; fields have limits (`thing` 20 characters, `time` date format, etc.).
- **You must not induce subscription** (no "subscribe to use").

Best practice: request subscription in a **specific context** (after placing an order, ask "Would you like to receive shipping updates?") rather than asking for a pile of subscriptions at login.

### 4.4 Official Account Integration

- Mini Programs can be linked to Official Accounts (up to 500 for the same entity, 5 for different entities)
- Official Account articles can embed Mini Program cards/codes → driving traffic
- Mini Programs can open Official Account articles (`wx.openOfficialAccountArticle`; requires a base library version)
- Follow Official Account component `<official-account>` (subject to scene value restrictions)

### 4.5 Channels Integration

- Channels can link to Mini Programs
- Live streams can attach Mini Program products
- Requires activating a Channels Store / Mini Program Transaction Component

### 4.6 Search Optimization

- Mini Program name, description, and service category affect search ranking
- Pages allowed in `sitemap.json` are easier to find
- Put keywords in page titles (`navigationBarTitleText`)
- WeChat Search can configure a brand official zone (requires brand verification)

### 4.7 Offline Scenarios

- Put Mini Program codes in stores/on packaging
- "Mini Programs Nearby" requires activation and store configuration (qualifications required)
- Scan-to-order/queue/parking are high-frequency offline entry points

---

## 5. Retention Design

| Tactic | Description |
|---|---|
| Check-in/tasks | Build habits; don't make them "must share" |
| Growth system | Levels/points/badges |
| Content updates | Only continuously fresh content gives a reason to return |
| Subscription message win-back | Reach users at key moments |
| Service notifications | Order/booking status changes |
| My Mini Programs (history list) | Visible in the user's pull-down; get the icon and name right |

**The core of retention is "having a reason to come back"**, not notification tricks.

---

## 6. Data Dashboard (Essential for Growth)

| Metric | Calculation | Use |
|---|---|---|
| UV/PV | Visiting users/visits | Scale |
| New users | First visits | Acquisition effectiveness |
| Next-day/7-day retention | Return-visit ratio | Product health |
| Share rate | Sharers/active users | Virality |
| Conversion rate | Payers/visitors | Monetization efficiency |
| ARPU | Revenue/active users | Value per user |
| Customer acquisition cost | Promotion spend/new users | Ad spend decisions |

---

## 7. Monetization Timing Advice

```
0–10k users: Don't run ads; focus on the experience and validate retention
10k–100k users: Activate Traffic Master; use only rewarded video + native template, no interstitials
100k+: Combine ads + membership/e-commerce for tiered monetization
```

**Running ads too early kills retention**; ad revenue won't offset the churn.

---

## 8. Growth Red Lines (Touch Them and You're Done)

| Behavior | Classification |
|---|---|
| "Share to 3 groups to unlock" | Inducing sharing |
| "Follow the Official Account to read the full text" | Inducing follows |
| Multi-level distribution (rewards for recruiting people) | Violation |
| Fake lotteries / rigged winners | Fraud |
| Traffic/order fraud | Violation |
| Inducing app downloads | Violation |
| False advertising ("best", "first", "100%") | Advertising Law |
| Unauthorized use of others' IP | Infringement |
