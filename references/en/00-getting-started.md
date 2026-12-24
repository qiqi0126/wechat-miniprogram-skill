# 00 · From Zero to Launch

> A directly actionable schedule. Do it in order; every step lists its "deliverable" and "acceptance criteria". If acceptance fails, do not move on to the next step.

## Overview: The Timeline of a Real Mini Program

| Stage | Effort | Blocker |
|---|---|---|
| Project initiation and category confirmation | 0.5 day | Category qualification may take 1–2 weeks |
| Registration + verification | 1–3 days | Verification payment requires finance to cooperate |
| Filing | 1–20 working days | **Longest blocker**, must start first |
| Project setup | 1 hour | — |
| Core feature development | 3–20 days | Backend API integration |
| Application for open capabilities such as payment/login | 1–5 days | Requires verification + scenario review |
| Self-testing and experience score | 1–2 days | — |
| Submit for review | 1–7 days (may be submitted multiple times) | Rejection means queueing again |
| Gray release and full release | 1–3 days | — |

**Bottom line: anything that can run in parallel should run in parallel.** Start filing, verification, category qualification, and payment application on day one—don't wait until the code is written.

---

## Stage 0: Project Initiation (half a day; decides everything that follows)

### 0.1 Write Three Sentences Clearly

```
For 【whom】, solve 【what problem】, with 【what core interaction】.
```

If you can't write them, don't start. Each of the three sentences directly determines: the category, the page structure, and whether this is even something a Mini Program can do.

### 0.2 Deciding "Should This Be a Mini Program?"

| Good fit for a Mini Program | Not suitable; choose something else |
|---|---|
| Use-and-go: ordering, booking, registration, lookup, utilities | 3D games that require long immersive sessions |
| Heavy reliance on WeChat's social graph: group buying, boost-for-deals, group relay | Complex hardware control requiring a persistent background process or long-lived Bluetooth connections |
| Offline QR-code entry points: ordering, parking, access control | Applications with heavy file processing and a need for a local database |
| Needs WeChat Pay and subscription messages to reach users | Browser-like apps that need to open arbitrary web pages/external links |

A Mini Program **cannot**: download and install native apps, jump to arbitrary external links (except business-domain whitelist), run in the background, play large amounts of media other than local video, use `eval` / dynamically execute code, or use `document`/`window`.

### 0.3 Choose a Category (crucial; choosing wrong guarantees rejection)

1. Open [Service Categories](https://developers.weixin.qq.com/miniprogram/product/material/).
2. Pick 1 **primary category** + at most 5 additional categories. The primary category determines the review standard.
3. Read "Required qualifications" for each. Commonly required qualifications:

| Category | Required qualification |
|---|---|
| Healthcare, medical devices | Medical Institution Practice License / device distribution permit |
| Finance, insurance, securities | Financial license; individual entities are not allowed at all |
| Education (academic tutoring) | School operating permit |
| Live streaming | Online Cultural Business Permit or equivalent qualification |
| Recruitment, job seeking | Human resources service permit |
| Real estate, brokerage | Brokerage agency filing certificate |
| Food delivery | Food business license |
| Travel | Travel agency business operating permit |
| E-commerce platforms | Some require ICP / EDI |

4. In gray areas, cut first: remove borderline features, get approved under the primary category, and add categories later.

### 0.4 Entity Selection

| | Individual entity | Enterprise/organization entity |
|---|---|---|
| WeChat Pay | ❌ | ✅ |
| Phone number quick verification | ❌ | ✅ (requires verification) |
| Traffic Master ads | ✅ (must meet the UV threshold) | ✅ |
| Number registrable | 5 | 50 |
| Category scope | Restricted | Full |
| Verification fee | None (cannot be verified either) | 300 yuan/year |

**If you want to make money, use an enterprise entity. No exceptions.**

---

## Stage 1: Registration and Verification (1–3 days)

1. Visit [mp.weixin.qq.com](https://mp.weixin.qq.com) → Register now → Mini Program.
2. Use an email address that has **never been registered with the WeChat Official Accounts Platform**. QQ mail / corporate mail both work.
3. Activate the email → choose the entity type → fill in entity information:
   - Enterprise: Business License, corporate account or legal representative's WeChat verification
   - Sole proprietor: business license + operator information
   - Individual: ID card + scan the QR code with your own WeChat
4. Record the **AppID** (Settings → Basic Settings).
5. Generate the **AppSecret**: Development Management → Development Settings → Reset. **Shown only once**; save it in a password manager immediately.
6. For enterprises, complete WeChat verification: Settings → Basic Settings → WeChat Verification → 300 yuan → 1–5 working days.

### Member Configuration (do it now, otherwise collaborators cannot develop)

Development Management → Member Management:
- **Project members**: developers (can upload code), experience members (can use the trial version)
- **Experience member limit 90**, project member limit 100
- Before launch, add all QA colleagues as experience members; don't test with real users

**Acceptance**: "Log in to WeChat DevTools and confirm you can see this Mini Program" proves the AppID ownership is correct.

---

## Stage 2: Filing (start immediately, 1–20 working days)

### Entry Point

Official Accounts Platform → Settings → Basic Settings → Mini Program Filing → Fill in filing information.

### What to Prepare

- Entity documents: business license / ID card
- Person in charge's ID card (front and back), phone number, email
- Mini Program service content type (choose from the dropdown; if wrong, it is returned and you start over)
- Emergency contact name + phone number (cannot be the person in charge)
- "Mini Program Filing Commitment Letter" (signed online)
- Some provinces require additional materials (e.g., pre-approval documents)

### Process

```
Fill in filing information → platform preliminary review (1–3 days) → submit to MIIT → communications administration review (1–20 working days) → filing number issued
```

### Key Rules

- **From 2023-09-01**, unfiled Mini Programs cannot go live (be published).
- Existing Mini Programs already live must complete filing by 2024-03-31, or they will be taken down.
- During the filing period you can develop and use the trial version; **you just cannot publish**.
- One Mini Program, one filing number; changes to entity information require a "filing change".
- Individual entities can also file, but the service content types are restricted.

**Acceptance**: The filing number is visible on the Official Accounts Platform, and the status is "Approved".

---

## Stage 3: Development Environment Setup (1 hour)

1. Download [WeChat DevTools](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html) and choose "Stable".
2. Log in (scan the QR code).
3. Four things in Settings:
   - Security Settings → enable "Service Port" (needed for CLI / automation)
   - General Settings → enable "Auto Save"
   - Editor Settings → configure indentation and format-on-save to your preference
   - Proxy Settings → configure per your company network
4. Create a new project:
   - Choose an empty directory
   - Enter your real AppID (don't use a test AppID; test AppIDs cannot preview some capabilities on real devices)
   - Backend service: choose "Do not use cloud services" if not using Cloud Development
   - Template: choose "JavaScript - Basic Template" or "No template"
5. Install plugins (optional but strongly recommended): VSCode + `minapp` (WXML highlighting) + `wechat-miniprogram-snippets`.

---

## Stage 4: Technology Selection (1–2 hours; decide before you start coding)

### Should You Use a Framework

| Option | Good for | Trade-off |
|---|---|---|
| Native Mini Program | Most projects; small teams; seeking stability and zero review risk | No build step; verbose to write |
| Taro / uni-app | Existing React/Vue teams; one codebase for multiple platforms | Complex build chain, an extra debugging layer, some native capabilities require plugins |
| Cloud Development | Teams without a backend; rapid validation; small-to-medium traffic | Locked into the WeChat ecosystem, high migration cost, costs grow with usage |

**Default recommendation: native Mini Program + Cloud Development or a self-built lightweight backend.** This saves 80% of the build-configuration hassle.

### Should You Use TS

You can; official templates support it. But note:
- Install type definitions: `miniprogram-api-typings`
- Enable "Use TypeScript Compile Plugin" for compilation
- If no one on the team is comfortable with TS, don't force it; half-baked TS is worse than JS

### UI Options

| Option | Notes |
|---|---|
| Native + custom design tokens | Most controllable, recommended |
| WeUI (`weui-wxss`) | Official look, good for utility apps, minimal modification |
| Vant Weapp | Most complete component set, active community; mind the bundle size |
| TDesign Mini Program | Tencent's official new design language, high-quality components |

Installing a component library is always the same: `npm i` → DevTools "Tools → Build npm" → reference via `app.json` or a page's `usingComponents`.

---

## Stage 5: Project Skeleton (half a day)

Following `01-project-and-config.md`, create the directory structure and write all this infrastructure once; every page later benefits:

1. `config/env.js` — multi-environment baseURL
2. `utils/request.js` — unified requests: token injection, re-login on 401, error toast, timeout retry
3. `utils/auth.js` — silent login, login-state check, replay after login
4. `utils/storage.js` — cache wrapper with expiration
5. `services/*.js` — split APIs by business domain; pages don't call `wx.request` directly
6. `app.wxss` — design tokens (colors, font sizes, spacing, border radius, shadows) + reset styles
7. `components/` — extract at least 3: `empty` (empty state), `loading` (loading), `button` (debounced button)

**Acceptance**: Create a new page and be able to complete "call API → render list → empty state → error retry" within 5 minutes without touching the infrastructure again.

---

## Stage 6: Core End-to-End Loop Development

### Development Order (empirical, significantly reduces rework)

```
1. Static pages: first draw all pages with mock data (wxml + wxss)
2. Wire up data: connect real APIs; implement loading / empty / error states
3. Wire up identity: silent login + authorization when needed
4. Wire up transactions: order → payment → order status (if applicable)
5. Wire up reach: subscription messages, share cards, customer service
6. Polish the experience: skeleton screens, pull-to-refresh, back-to-top, debounce, animations
```

### Self-Check List After Completing Each Module

- [ ] How does it behave on a weak network (DevTools "Network → 3G / Offline")?
- [ ] Do API failures show understandable prompts and a retry entry?
- [ ] Does rapid tapping cause duplicate submissions?
- [ ] Does returning from the background (`onShow`) trigger duplicate requests?
- [ ] Have you tried empty lists, very long text, very long nicknames, and failed image loads?
- [ ] Have you tried both iOS and Android? (Preview on real devices, don't just look at the simulator.)

---

## Stage 7: Pre-Launch Configuration (one day; don't leave it until review submission)

### 7.1 Server Domains

Development Management → Development Settings → Server Domains; configure four types separately:

| Type | Used for |
|---|---|
| request valid domain | `wx.request` |
| uploadFile valid domain | `wx.uploadFile` |
| downloadFile valid domain | remote images for `wx.downloadFile` and `wx.previewImage` (some scenarios) |
| socket valid domain | `wx.connectSocket` / `wx.connectSocket` |

Rules: must be HTTPS, must be a filed domain, **no ports, no IP addresses, no localhost**; paths don't take effect (only the domain is recognized). Up to 20 per type.

### 7.2 Business Domains

For pages loaded by the `web-view` component. Requires:
- Domain has been filed
- Download the verification file, place it in the domain root directory, and make it accessible
- Up to 20

### 7.3 Privacy Statement

Settings → Service Content Declaration → User Privacy Protection Guidelines. See `09-compliance-and-review.md`.

### 7.4 User Privacy-Related Configuration

- `app.json`'s `requiredPrivateInfos`: using `getLocation`, `chooseLocation`, `chooseAddress`, etc. requires declaration, otherwise it fails outright.
- `app.json`'s `permission`: `desc` for `scope.userLocation` is required and explains the purpose.

### 7.5 Others

- `sitemap.json`: default `{"rules":[{"action":"allow","page":"*"}]}`; for pages you don't want searchable, set `disallow`.
- "Settings → Basic Settings → Mini Program Categories": confirm the category has been added and the qualification approved.
- Under "Settings → API Settings", check capabilities that require separate application (e.g., live streaming, customer service, location APIs).

---

## Stage 8: Self-Testing and Experience Score

### 8.1 Mandatory Test Matrix

| Dimension | Values |
|---|---|
| Device | One iPhone + one Android (preferably a low-end device) |
| OS | Latest iOS + Android 10-ish |
| WeChat version | Latest + one older version (to check base library compatibility) |
| Network | Wi-Fi / 4G / weak network / offline |
| Account | New user, existing user, logged out, expired session |
| Entry point | QR scan, search, share card, Official Account link, home-screen icon |
| Scenario | First screen, list pagination to the end, form validation, payment cancel, payment success, back button |

### 8.2 Experience Score (Audits)

DevTools → Debugger → Audits → Run. Focus on:

- **Performance**: first-screen time, `setData` duration, image size
- **Experience**: are tap targets large enough, are there `scroll-view` nesting issues
- **Best practices**: any `console`, whether on-demand injection is enabled

If the score is < 80, don't submit for review; first fix per `10-performance.md`.

---

## Stage 9: Submit for Review

### Six Things to Do Before Submitting

1. Upload code: version number (e.g., `1.0.0`) + project notes (state clearly what changed in this version).
2. Official Accounts Platform → Version Management → Development Versions → Submit for Review.
3. Fill in "Feature Pages": choose 3–5 page paths that best represent the functionality.
4. Fill in "Test Account": if there is login, you must provide a usable test account and password, **and make sure the account has data**.
5. Choose "Service Category" (consistent with page functionality).
6. If there are special capabilities (payment, live streaming, location), confirm they have been enabled.

### Review Time

- Usually 1–3 working days; at peak times (before holidays) 5–7 days.
- Expedited channel: in some cases you can state an urgent reason when submitting, but it is not guaranteed to pass.

### Keys to Passing on the First Try

See the rejection checklist in `09-compliance-and-review.md`. The five most frequent:

1. Category doesn't match functionality
2. Pages contain test data / test copy
3. Blank pages saying "Coming soon" or "Under development"
4. Privacy policy missing or inconsistent with collection behavior
5. Content only visible after forced login / forced authorization

---

## Stage 10: Release and Gray Rollout

1. After review passes → Version Management → Release.
2. Supports **staged release**: 10% / 50% first → observe for 24 hours → full release.
3. During staged release you can "Stop Release" to roll back.
4. After full release, users on the old version update on their next cold start (not immediately).

### 24-Hour Post-Launch Monitoring

- Operations Center → Error Logs: is there a spike in new errors
- Performance Monitoring → startup time, page time
- Payment orders: are any orders dropped
- User feedback: customer service messages, community

---

## Appendix: One-Page Checklist (print it out and use it)

```
[ ] Category selected, qualification approved
[ ] Enterprise entity verified (required for payment/phone number)
[ ] Filing submitted (ideally approved)
[ ] AppID correct; AppSecret only on the server side
[ ] All four server domain types configured, all HTTPS, no ports
[ ] Privacy guidelines declare all collected items
[ ] requiredPrivateInfos / permission configured
[ ] Main package < 2MB, on-demand injection enabled
[ ] All pages free of test data and placeholder copy
[ ] Non-essential pages browsable when not logged in
[ ] Weak network / offline shows prompts and retry
[ ] One round of real-device testing on both iOS + Android
[ ] Experience score >= 80
[ ] Test account provided with data
[ ] Payment enabled and one real order completed (if applicable)
[ ] Subscription message templates applied for (if reaching users)
[ ] Share card image 5:4 and < 128KB
[ ] Customer service / feedback entry exists
```
