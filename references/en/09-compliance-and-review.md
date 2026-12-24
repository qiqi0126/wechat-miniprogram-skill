# 09 · Compliance and Review

> This chapter determines whether your Mini Program can go live. **Read it before writing code, and read it again before submitting for review.**

## I. Filing (Mandatory Requirement)

### 1.1 Who Must File

All Mini Programs must file. Individual entities must file too.

### 1.2 Timeline

| Time | Rule |
|---|---|
| From 2023-09-01 | Newly registered Mini Programs must file before they can be listed and published |
| Before 2024-03-31 | Previously listed Mini Programs must complete filing; those that miss the deadline will be delisted |
| Thereafter | Changes to entity information or service content require a "filing change" |

### 1.3 Document Checklist

- Organizer documents (business license / private non-enterprise organization certificate / individual ID card)
- Entity responsible person's ID (front and back)
- Mini Program responsible person's ID + mobile number + email
- Emergency contact (must not be the same person as the responsible person)
- Service content type (selected from a drop-down; determines review strictness)
- "Mini Program Filing Commitment Letter" (signed online)
- Pre-approval for special industries (news, publishing, education, healthcare, pharmaceuticals, culture, radio, film and television programs, etc.)

### 1.4 Common Rejection Reasons

| Reason | Fix |
|---|---|
| Service content type does not match actual features | Choose again so it is consistent with the category |
| Entity responsible person does not match the ID information | Verify the name/ID number |
| Emergency contact's mobile number is the same as the responsible person's | Use a different person |
| ID photo is blurry/reflective/edges are missing | Retake it with all four corners visible |
| Mini Program name contains prohibited words | Rename it (the name must match the filing information) |
| Commitment letter is unsigned/signing method is incorrect | Sign online as instructed |
| Server is located outside mainland China | Filing requires domestic servers/cloud resources |

### 1.5 Development During Filing

You can develop, preview on a real device (trial version), and upload code; **you just can't click "Publish".** So submit the filing as early as possible.

---

## II. Privacy Protection (a Major Review Pitfall)

### 2.1 Overlapping Laws and Rules

- Personal Information Protection Law
- Provisions on the Administration of Mobile Internet Application Information Services
- WeChat's "Mini Program User Privacy Protection Guidelines" mechanism

WeChat's mechanism is **API-level control**: you can call an API only if you have declared in the admin console what type of information it processes. Declarations that do not match actual practice will be penalized.

### 2.2 Two Steps

**Step 1: Fill in the guidelines in the admin console**

Settings → Service Content Declaration → User Privacy Protection Guidelines → Edit. Declare item by item:

- Types of information collected (location, photo album, microphone, mobile number, contacts, fitness data, clipboard…)
- Purpose description (must be specific; "used to improve our service" is not acceptable)
- Whether it is shared with third parties
- Storage period
- Contact information

**Step 2: Integrate privacy authorization into the code**

```js
// app.js or the first page
wx.getPrivacySetting({
  success: (res) => {
    // res.needAuthorization: whether user consent is required
    // res.privacyContractName: "xxx Privacy Protection Guidelines"
    if (res.needAuthorization) {
      this.setData({ showPrivacy: true })
    }
  }
})
```

```xml
<view wx:if="{{ showPrivacy }}" class="privacy-mask">
  <view class="privacy-box">
    <view class="title">隐私保护提示</view>
    <view class="content">
      在使用我们的服务前，请阅读
      <text bindtap="openContract" class="link">《{{ privacyContractName }}》</text>
    </view>
    <button
      open-type="agreePrivacyAuthorization"
      bindagreeprivacyauthorization="onAgree"
      class="btn">同意并继续</button>
    <button bindtap="onReject" class="btn-plain">暂不使用</button>
  </view>
</view>
```

```js
Page({
  data: { showPrivacy: false, privacyContractName: '' },

  onLoad() {
    wx.getPrivacySetting({
      success: (res) => {
        this.setData({
          showPrivacy: res.needAuthorization,
          privacyContractName: res.privacyContractName
        })
      }
    })
  },

  openContract() {
    wx.openPrivacyContract({ fail: () => wx.showToast({ title: '打开失败', icon: 'none' }) })
  },

  onAgree() {
    this.setData({ showPrivacy: false })
    this.doInit()
  },

  onReject() {
    wx.showModal({
      title: '提示',
      content: '拒绝后将无法使用相关功能，你可以随时在设置中重新授权',
      confirmText: '重新阅读',
      success: (r) => { if (r.confirm) this.openContract() }
    })
  }
})
```

**From base library 2.32.3 onward**, you can also couple privacy consent with the phone number/avatar button:

```xml
<button open-type="getPhoneNumber|agreePrivacyAuthorization"
        bindgetphonenumber="onGetPhone"
        bindagreeprivacyauthorization="onAgree">同意并授权手机号</button>
```

### 2.3 Privacy API ↔ Information Type Mapping (Must Be Declared to Call)

| API | Information to Declare |
|---|---|
| `wx.getLocation` / `onLocationChange` | Location information |
| `wx.chooseLocation` / `choosePoi` / `chooseAddress` | Location information / shipping address |
| `wx.chooseMedia` / `chooseImage` (photo album) | Photo album (selected photo or video information) |
| `wx.chooseMedia` (camera) / `camera` component | Camera |
| `wx.getRecorderManager` / `startRecord` | Microphone |
| `wx.getClipboardData` | Clipboard |
| `wx.getPhoneNumber` (button) | Mobile number |
| `wx.getUserProfile` (deprecated) | Avatar and nickname |
| `chooseAvatar` button | Avatar |
| `wx.getWeRunData` | WeRun step count |
| `wx.addPhoneContact` | Contacts |
| `wx.chooseInvoiceTitle` / `chooseInvoice` | Invoice information |
| `wx.chooseContact` (some versions) | Contacts |
| `wx.startBluetoothDevicesDiscovery` | Bluetooth |
| `wx.startWifi` | Wi-Fi list |
| `wx.getScreenBrightness` (some) | Device information |

**Not declared → the API is directly unavailable** (it does not throw an error; it fails silently). This is the issue most likely to waste hours of troubleshooting.

### 2.4 Other Privacy Must-Dos

- [ ] On first entry, **do not** show any authorization prompt (do not request location/photo album access immediately)
- [ ] Request the corresponding permission only when the user **triggers a specific feature**
- [ ] After authorization is denied, **basic features** must still work (users must not be forced to authorize just to browse)
- [ ] Provide a **privacy policy access entry** (not only in the modal; the settings page must have one too)
- [ ] Provide an **account deletion** entry (mandatory when user information is involved)
- [ ] For third-party SDKs (such as analytics and maps), the information sharing must be stated in the guidelines
- [ ] Child/minor scenarios require guardian consent (under 14 is considered sensitive)

---

## III. Categories and Qualifications

### 3.1 Category Selection Principles

1. **The primary category must match the core functionality of the home page**; reviewers judge the category from their first look at the home page.
2. Up to 5 additional categories are allowed, and each must match its qualification requirements.
3. Listing more categories is not a problem; the problem is **listing features that don't exist** (this will be judged as false).
4. Some categories require uploading an "industry license" for manual review (1–3 days).

### 3.2 Common Categories That Require Qualifications (Excerpt)

| Category | Qualification |
|---|---|
| Medical care/medical devices | Medical institution practice license, medical device business license |
| Pharmaceuticals | Pharmaceutical business license |
| Finance/insurance/securities/lending | Financial license (not available to individual entities) |
| Education — academic tutoring | School operation permit |
| Education — degree education | School operation permit |
| Live streaming | Online cultural business license / information network audiovisual program license |
| Recruitment | Human resources service license |
| Real estate | Real estate brokerage agency filing |
| Catering — food delivery | Food business license |
| Travel | Travel agency business license |
| Dating and matchmaking | Qualification required + real-name verification |
| Games | Publication number (for mini games) |
| News and information | Internet news information service license |
| Publishing/online literature | Online publishing service license |

### 3.3 Typical Signs of Category Mismatch

- The home page is e-commerce, but the category is "Tools" → rejection
- The category is "Education", but there is no educational qualification → rejection
- There is a live streaming feature, but "Live streaming" is not selected → rejection + the capability may be disabled

**How to fix it**: either obtain the qualification for the category or take the feature offline.

---

## IV. Review Rejection Checklist (Ordered by Frequency)

### 4.1 Feature-Related (Most Frequent)

| Rejection Reason | What It Actually Means | Fix |
|---|---|---|
| "Mini Program features are incomplete/unusable" | Pages don't open, buttons do nothing, accounts used by features have no data | Provide a working test account + populate test data; remove unfinished entry points |
| "Some pages cannot be accessed" | Dead links, blank screens, 403 | Click through every page |
| "Features are too simple" | Only one page/one static display | Add a real end-to-end feature flow |
| "Mini Program content involves test data" | Pages contain "test", "demo", "Zhang San" | Replace with real content |
| "Mini Program involves unfinished features" | There are "stay tuned" or "coming soon" notices | Hide these entry points |
| "Please provide a test account" | Login exists, but no account was provided | Enter the account and password when submitting for review |
| "Actual features do not match the category" | Wrong category | Change the category or the features |
| "Induces sharing/following" | Usable only after sharing; viewable only after following | Remove the forced requirement |
| "Induces downloads/redirects" | Directs users to an app/external link | Remove |
| "Virtual payment" | Using WeChat Pay to buy virtual goods on iOS | Change the approach |

### 4.2 Content-Related

| Rejection Reason | Fix |
|---|---|
| "Content is vulgar/pornographic/violent" | Clean up UGC + integrate content security |
| "User-generated content exists but there is no review mechanism" | Integrate `msgSecCheck` / `mediaCheckAsync` + a report entry |
| "Involves news information but lacks qualifications" | Remove the news module or obtain the qualification |
| "Involves medical advice" | Add a disclaimer or remove it |
| "Involves financial/investment information" | Obtain the qualification or remove it |
| "Images/copy infringe on others' rights" | Replace the assets |

### 4.3 Qualifications and Entity-Related

| Rejection Reason | Fix |
|---|---|
| "Category qualification not submitted" | Upload the qualification |
| "Entity does not match the qualification" | Use a qualification held by the entity |
| "Involves a special industry without providing a license" | Obtain the pre-approval |
| "Mini Program name involves a trademark" | Provide trademark authorization or rename it |
| "Name does not match actual features" | Rename it |

### 4.4 User Experience-Related

| Rejection Reason | Fix |
|---|---|
| "Obvious experience issues exist" | Fix broken layouts, obscured buttons, and overflowing text |
| "Login is required to browse" | Allow browsing without login |
| "Requests authorization immediately on entry" | Request it only when needed |
| "Has pop-ups that cannot be closed" | Add a close button |
| "Pages load too slowly" | Optimize the first screen |
| "Adaptation issues on iOS" | Test iOS on a real device |

### 4.5 Privacy and Compliance-Related

| Rejection Reason | Fix |
|---|---|
| "Privacy policy not provided" | Configure the guidelines + add a page entry |
| "Privacy policy does not match actual collection" | Align them item by item |
| "No account deletion entry" | Add an account deletion flow |
| "Collecting more information than necessary" | Remove unnecessary data collection |
| "Missing minor protection measures" | Add an age prompt/youth mode |

---

## V. Content Security (Mandatory for UGC)

### 5.1 APIs

```js
// Text detection (cloud call; no access_token required)
const { result } = await wx.cloud.callFunction({
  name: 'checkText',
  data: { content: '用户输入的内容' }
})
// Or on the server:
// POST https://api.weixin.qq.com/wxa/msg_sec_check?access_token=
// body: { content, version: 2, scene: 2, openid }
// → result.suggest: 'pass' | 'review' | 'risky'
```

| API | Purpose | Restriction |
|---|---|---|
| `msg_sec_check` | Text detection | Up to 2500 characters per call; rate-limited |
| `media_check_async` | Asynchronous image/audio/video detection | Results are delivered by callback after submission; takes a few seconds |
| `img_sec_check` | Synchronous image detection (legacy) | async is recommended |

### 5.2 Integration Strategy

```
User submission → front-end local sensitive-word pre-filter (optional) → backend calls msg_sec_check
  → pass: publish directly
  → review: enter the manual review queue (not displayed)
  → risky: reject + show a prompt
Images/videos → media_check_async → callback → update status
```

**You must also provide**:
- A report entry (next to every piece of UGC)
- Block/delete capability (you can delete from your own admin console)
- A penalty mechanism for violating users
- A customer service/appeal entry

**Reviewers will actually test this**: post a piece of sensitive content and see whether it is blocked. Not blocked = rejection.

### 5.3 Sensitive-Word Pre-Filter

Build your own sensitive-word list as the first line of defense to reduce API calls. Be careful not to use overly broad replacement (it will mask normal words); a tiered approach is recommended: match → block/pending review.

---

## VI. Operational Red Lines (Violating Them Means a Ban)

| Violation | Consequence |
|---|---|
| Inducing sharing (usable only after sharing, rewards for sharing) | Share capability restricted / ban |
| Inducing follows of Official Accounts | Same as above |
| Multi-level distribution / recruitment-based rebates | Ban |
| Virtual payment (buying virtual goods on iOS) | Payments disabled |
| Gambling, lotteries, prize draws (without qualifications) | Ban |
| Medical diagnosis, stock recommendations, invoice issuance on behalf of others | Ban |
| Scraping user information, contacts marketing | Ban + legal liability |
| Forging WeChat UI (posing as official) | Ban |
| Embedding web pages in a Mini Program as a "shell" | Rejection/ban |
| Using unauthorized IP (anime characters, trademarks) | Delisting |
| Malicious volume inflation, fake transactions | Removal + ban |

Full rules: https://developers.weixin.qq.com/miniprogram/product/reject.html

---

## VII. Protection of Minors

You must implement the following when these scenarios apply:

- Age range prompt (optional on first entry)
- Parental controls/youth mode (basically mandatory for games, social, and live streaming)
- Tipping and top-up limits (live streaming and content categories)
- Must not collect information from children under 14 (unless guardian consent is obtained)

Common review requirement: the youth mode entry must be visible for live streaming, social, gaming, and education categories.

---

## VIII. User Rights (Legal Requirements)

| Right | Product Implementation |
|---|---|
| Right to be informed | Privacy policy available for viewing |
| Right of access | Profile page |
| Right to rectification | Edit profile |
| Right to erasure | Delete content/clear data |
| Withdrawal of consent | Authorization can be turned off in settings (opens `wx.openSetting`) |
| Right to account cancellation | Account deletion entry |
| Right to data portability | Export data (required for large platforms; optional for small apps) |

**Minimal account deletion flow**:

```
Me → Settings → Delete account
  → List the data that will be deleted
  → Tick to confirm
  → Submit → server marks the account as pending deletion (15-day cooling-off period) → permanently delete when the period expires
```

---

## IX. Pre-Submission Self-Check Process (Follow It)

### 9.1 Devices and Accounts

- [ ] Test with a WeChat account that has **never logged in** (new-user perspective)
- [ ] Test with a **test account** (populated-data perspective)
- [ ] iPhone real device + Android real device

### 9.2 Page-by-Page Check

- [ ] Every page opens with no blank screen
- [ ] Every button responds; no "nothing happens when tapped"
- [ ] No placeholder content such as "test", "demo", "1234"
- [ ] No "stay tuned" or "feature under development"
- [ ] No dead links or 404s

### 9.3 Compliance Checks

- [ ] No mandatory authorization pop-up on first entry
- [ ] Privacy policy has an entry and opens properly
- [ ] Information collected matches the declaration in the guidelines
- [ ] Account deletion entry exists (if applicable)
- [ ] UGC has content security + a report entry
- [ ] No inducement to share/follow/download
- [ ] Category matches home page functionality
- [ ] Qualifications uploaded for categories that require them

### 9.4 Technical Checks

- [ ] All server domains configured (including upload/download/socket)
- [ ] No http requests, IP addresses, or ports
- [ ] `requiredPrivateInfos` configured
- [ ] Experience rating ≥ 80
- [ ] No `console.log` leaking sensitive information
- [ ] No hard-coded test account passwords

### 9.5 Materials

- [ ] Test account + password (clearly state which page to log in from)
- [ ] Feature page paths (3–5)
- [ ] Release notes (what this version does)
- [ ] A note if special capabilities are needed

---

## X. After a Rejection

### 10.1 Understanding the Rejection Reason

Rejection reasons usually give a **rule clause + a short description**. Read them together with the "review screenshots" (review details are in Version Management).

### 10.2 Order of Handling

```
1. Locate: which page is in the screenshot, and which rule it corresponds to
2. Fix: change the code/category or obtain qualifications
3. Retest: go through the self-check list in Section 9 again
4. Resubmit: submit again in Version Management, and note "Fixed xxx" in the remarks
5. If you believe it is a misjudgment: use the appeal entry ("Appeal" on each rejection detail page) and attach evidence
```

### 10.3 Tips for Improving the Approval Rate

- State clearly in the remarks which items were changed and which rejection reason each addresses.
- Use screenshots/screen recordings as supporting material (some rejections allow attachments).
- Don't resubmit the same version repeatedly within one day (it looks perfunctory).
- Appeals should be reasoned and evidence-based, not emotional.

### 10.4 Common Misjudgments and Appeals

- Category misjudged: attach a feature description + category rationale.
- Content misjudged: attach an explanation of content compliance.
- Qualification already uploaded but still rejected: attach the qualification number + a screenshot showing the upload time.

---

## XI. Violation Penalty System

| Level | Manifestation |
|---|---|
| Warning | In-app message notification; rectify within a deadline |
| Feature restriction | Restricts individual capabilities such as sharing, search, or payments |
| Version rejection/delisting | The current version is unavailable |
| Ban | The entire Mini Program is inaccessible |
| Entity ban | All Mini Programs under the entity are affected |

**Recovery**: rectify as instructed in the notification → submit an appeal → platform re-review. Entity bans are extremely difficult to lift.

---

## XII. Compliance Quick Reference Card (Tape It to Your Desk)

```
✅ Must have: filing, privacy guidelines, privacy policy entry, content security, report entry, account deletion entry
✅ Must do: category matches features, test account has data, no placeholder pages, no dead links
❌ Never touch: induced sharing, multi-level distribution, iOS virtual payments, unlicensed qualifications, scraping user information
❌ Never touch: authorization pop-up on entry, mandatory login to view, sharing required to use
```
