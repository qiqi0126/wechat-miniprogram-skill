# 13 · Pitfall Checklist

> Search by "symptom". When you hit an unfamiliar error, search here first — it can save a lot of trial and error.

## I. Compilation and Build

| Symptom | Cause | Fix |
|---|---|---|
| `JSON 解析错误` | comments, trailing commas, single quotes | strict JSON |
| `xxx 未找到` (component) | wrong `usingComponents` path / component json missing `"component": true` | check them one by one |
| `Cannot find module` | wrong relative path / npm not built | paths are relative to the file; use the tool's "Build npm" |
| `Unexpected token 'export'` | used ESM without enabling enhanced compilation | turn on `es6`+`enhance` |
| `require is not defined` | used require in WXS | not supported in WXS |
| `wxss 编译错误` | used the `*` selector / unsupported CSS | switch to `page` or a class selector |
| Upload reports "size limit exceeded" | main package > 2MB | subpackages / CDN |
| On-device `babel`-related error | transpilation configuration issue | try turning off "ES6 to ES5", or upgrade the tool |
| `vendor.js` too large | imported the whole lodash/moment package | import on demand or switch to a lighter library |

---

## II. Pages and Routing

| Symptom | Cause | Fix |
|---|---|---|
| Page 404 | not registered in `app.json` / wrong path | register it, check case |
| `navigateTo:fail page limit exceeded` | page stack exceeds 10 levels | use `redirectTo` or control navigation |
| `switchTab:fail can not switch to no-tabBar page` | target is not a tabBar page | use `navigateTo` |
| `navigateTo:fail can not navigateTo a tabbar page` | target is a tabBar page | use `switchTab` |
| Page data not refreshed after going back | `onLoad` only fires once | refresh in `onShow`, or notify manually after `navigateBack` |
| Cannot access the previous page after `redirectTo` | the page was destroyed | pass parameters, or use global state |
| Page is blank with no error | `data` not initialized / render condition always false | check initial values and wx:if |
| Garbled `onLoad` parameters | no `decodeURIComponent` | decode, or parse with `scene` |
| Duplicate pages in the page stack | consecutive `navigateTo` to the same page | check before navigating, or use `redirectTo` |

---

## III. Data Binding and Rendering

| Symptom | Cause | Fix |
|---|---|---|
| List updates scrambled / form values shifted | missing `wx:key` or duplicate keys | use a unique field as the key |
| No update after `setData` | mutating `this.data` directly / wrong key path | use `'a.b'` / `'list[0].x'` |
| Functions inside `{{}}` don't run | function calls are not supported | use WXS or compute in advance |
| Object property changed but the view doesn't update | reference types need whole-object assignment | `this.setData({ obj: {...obj, a: 1} })` |
| Numbers displayed in scientific notation | large-number precision issue | store them as strings |
| `hidden` has no effect | conflicts with `wx:if` | use only one of the two |
| Rich-text images overflow | styles inside `rich-text` are not controllable | use the `nodes` array and add styles to img |
| Text overflows / is truncated | `text-overflow` not set | use `-webkit-line-clamp` or `overflow: hidden` |

---

## IV. Styles and Layout

| Symptom | Cause | Fix |
|---|---|---|
| Component styles won't change | components default to `isolated` | `externalClasses` or `styleIsolation: 'apply-shared'` |
| `scroll-view` doesn't scroll | no height set / missing `scroll-y` | give it a definite height |
| `scroll-view` doesn't scroll horizontally | children are not `inline-block` / missing `white-space: nowrap` | add the styles |
| Bottom covered by the safe area | safe-area not adapted | `padding-bottom: env(safe-area-inset-bottom)` |
| `fixed` elements misplaced when the iOS keyboard pops up | native behavior | use `adjust-position` or `page-container` |
| `z-index` has no effect | native components sit at a higher layer | use `cover-view` / `root-portal` |
| 1px border looks thicker | high-DPI screens | `transform: scaleY(0.5)` |
| Images stretched or distorted | `mode` not set | `aspectFill` / `widthFix` |
| `rpx` too large on big screens | 750 baseline | use px for font sizes or set an upper limit |
| Fonts don't apply | Mini Programs don't support local font files | load web fonts with `wx.loadFontFace` |

---

## V. Events and Interaction

| Symptom | Cause | Fix |
|---|---|---|
| Taps do nothing | event name in camelCase (`bindTap`) | change to `bindtap` |
| Event bubbling triggers the parent too | not stopped | use `catchtap` |
| Cannot get values from `dataset` | attribute was lowercased | `data-userId` → `dataset.userid` |
| Rapid taps cause duplicate submissions | no debounce | button `loading` + submit lock |
| Want `catchtap` to stop children from triggering the parent | direction misunderstood | `catch` stops bubbling from itself |
| Long press conflicts with tap | both are bound | use `longpress` + a duration check |
| Input value lost on blur | not written back with `setData` | sync in `bindinput` or save in `bindblur` |

---

## VI. Storage and Caching

| Symptom | Cause | Fix |
|---|---|---|
| `setStorageSync` errors | exceeds the 1MB per-key limit | split keys or store on the server |
| Total storage exceeded | exceeds 10MB | clean up old keys |
| Read back as a string but an object was expected | serialized when stored | unify JSON serialization rules |
| All data gone after clearing the cache | used `clearStorage` | use `removeStorage` to delete precisely |
| Shared state out of sync across pages | each page calls `getStorage` on its own | use global state or an EventBus |

---

## VII. Network and APIs

| Symptom | Cause | Fix |
|---|---|---|
| `url not in domain list` | domain not configured | configure it in the console + restart the tool |
| `ssl handshake failed` (Android only) | missing intermediate certificate | complete the certificate chain |
| Request doesn't carry the token | header filtered by the gateway / case | use `Authorization` |
| Backend doesn't receive POST data | content-type mismatch | explicitly set `application/json` |
| Upload response string fails to parse | `uploadFile` data is a string | `JSON.parse(res.data)` |
| Too many concurrent requests rejected | concurrency limit of 10 | queue / rate limit |
| Infinite loop after 401 | re-login returns 401 again | limit replay attempts |
| Occasional API timeouts | slow server / default 60s | set 10–15s + retries |
| On-device request succeeds but returns no data | HTTP cache | append a timestamp or `no-cache` |

---

## VIII. Login and Authorization

| Symptom | Cause | Fix |
|---|---|---|
| Cannot get nickname or avatar | `getUserInfo` has been deprecated | use `chooseAvatar` + `type="nickname"` |
| Authorization popup doesn't appear | user denied before | guide with `openSetting` |
| Phone number button does nothing | non-enterprise entity / not verified / quota exhausted | check errno 1400001 |
| Phone number code cannot be exchanged | older than 5 minutes / already used | exchange immediately |
| Still prompted to log in after logging in | token not stored / stored but not sent | check storage and header |
| Account gets mixed up after changing phone number | phone-binding logic overwrote the openid primary key | keep phone number as an auxiliary field |
| Silent login triggered concurrently multiple times | no singleton | add `loginPromise` |
| Works in DevTools but fails on devices | test account / AppID mismatch | use the real AppID |

---

## IX. Components and Native Components

| Symptom | Cause | Fix |
|---|---|---|
| `textarea` covers the popup | native components sit at the highest layer | use `cover-view` or `root-portal` |
| `video` misplaced in a scrolling list | native component issue | reduce the count / use `cover-view` |
| `canvas` exports blank | drawing not finished | export in a callback |
| `canvas` doesn't show network images | domain not configured / didn't wait for onload | `downloadFile` + `getImageInfo` |
| `map` covers other elements | native component | use `cover-view` |
| `picker` doesn't pop up on iOS | trigger element is covered | check z-index and the tappable area |
| Custom component `slot` doesn't show | `multipleSlots` not enabled | turn on the option |
| `selectComponent` returns null | component not fully rendered / wrong selector | fetch again after `wx.nextTick` |

---

## X. Subpackages and Package Size

| Symptom | Cause | Fix |
|---|---|---|
| Subpackage page 404 | path written relative to the main package | make it relative to the subpackage root |
| Referencing main-package assets from a subpackage fails | independent subpackages don't share | copy the assets into the subpackage |
| Main package exceeds 2MB | too many images/libraries | CDN + subpackages |
| Total package exceeds 30MB | too many assets | remove unused assets |
| Subpackage pre-download has no effect | quota exhausted / network policy | reduce package size or switch to `wifi` |
| Independent subpackage can't get `getApp()` | independent subpackages don't load the main package | don't use global state |

---

## XI. Permissions and Privacy

| Symptom | Cause | Fix |
|---|---|---|
| Privacy APIs fail silently | not declared in the guidelines | add the declaration in the console |
| `getLocation` fails directly | `requiredPrivateInfos` not configured | declare in app.json + apply in the console |
| Saving images succeeds only once | user previously denied album access | guide with `openSetting` |
| Authorization prompt on first launch gets rejected in review | wrong timing | request it when the user triggers the feature |
| Privacy popup doesn't appear | didn't call `getPrivacySetting` / base library too old | add the code, upgrade the base library |
| Poor iOS location accuracy | system permission "Approximate Location" | guide users to enable Precise Location |

---

## XII. Review-Related Issues

| Symptom | Cause | Fix |
|---|---|---|
| "Incomplete functionality" | placeholder pages / no data | remove the entry / provide test data |
| "Category mismatch" | category doesn't match home page features | change the category or the features |
| "Please provide a test account" | login exists but no account provided | fill in the account when submitting for review |
| "Privacy policy missing" | guidelines not configured | configure guidelines + add an entry point |
| "Induced sharing" | usable only after sharing | remove the requirement |
| "Virtual payment" | iOS uses WeChat Pay to buy virtual content | switch to virtual payment or change the product form |
| "Experience issues" | broken layout / jank | optimize on real devices |
| Same reason rejected repeatedly | didn't understand the rejection point | read the review screenshots and address each one |

---

## XIII. Real Devices and Compatibility

| Symptom | Cause | Fix |
|---|---|---|
| Works in the simulator, blank on devices | domain / transpilation / Node API | configure domains, enable enhanced compilation |
| Works on iOS, fails on Android | certificate chain / compatibility | always test on Android devices |
| Android back button behaves abnormally | `onBackPress` not handled (some frameworks) | handle the back logic |
| Styles broken in dark mode | not adapted | `theme.json` + `prefers-color-scheme` |
| Layout broken in large-font mode | not using flexible layout | use flex, avoid fixed heights |
| Bottom obscured on full-screen phones | safe area not adapted | `safe-area-inset-bottom` |
| Jank on low-end devices | too many nodes / images too large | simplify + compress |
| Features unavailable on older WeChat versions | base library version | degrade with `wx.canIUse` |

---

## XIV. Cloud Development

| Symptom | Cause | Fix |
|---|---|---|
| `cloud.init` errors | not activated / base library too old | activate the environment, upgrade the base library |
| Cloud function 404 | not uploaded / wrong environment | upload and deploy, verify env |
| Cloud function times out | default 3s | increase it in the console |
| Database queries return nothing | permission mode | change permissions or go through a cloud function |
| Image upload 403 | storage security rules | check permissions |
| Bill spikes | full-table scans without indexes / calls in a loop | add indexes, check logs |
| Works locally, errors in production | dependencies not installed / env variables | upload dependencies, configure variables |

---

## XV. Payments

| Symptom | Cause | Fix |
|---|---|---|
| `requestPayment:fail` with no details | parameter format | `package` must be `prepay_id=xxx`, `signType: RSA` |
| Payment succeeds but the order doesn't change | callback not received | check notify_url |
| Callback processed repeatedly | no idempotency | lock by order number |
| Amount off by 100x | mixing yuan and cents | use cents throughout the chain |
| Signature error | missing `\n` when concatenating / private key format | use the official SDK |
| iOS review rejected | virtual goods | change the approach |
| Refund fails | expired / exceeds the amount | query the order to confirm |

---

## XVI. Tools and Debugging

| Symptom | Cause | Fix |
|---|---|---|
| Tool can't open the project | directory has no `project.config.json` | re-import |
| Hot reload doesn't work | setting not enabled | enable "Compile Hot Reload" |
| Remote debugging won't connect | network/version | switch to USB debugging or use "Remote Debugging 2.0" |
| Can't capture https packets | certificate not trusted | install the certificate on the phone + trust it |
| `console` output gets cleared | page refresh | use "Debugger → Console" to preserve it |
| Upload gets stuck | network / proxy | turn off the proxy and retry |
| Preview QR code expired | short validity | regenerate |

---

## XVII. Ten Most Easily Overlooked Items

1. **`wx:key` not set** — the list gets scrambled after release, and you can't see it in testing.
2. **Duplicate requests in `onShow`** — every time users switch back from the background, one more row appears.
3. **Timers not cleared** — they keep running after the page is destroyed, causing a memory leak.
4. **Images without dimensions** — layout shifts while loading (poor CLS).
5. **`setData` on the whole list** — freezes as soon as there is a bit of data.
6. **Only request domains configured** — it only blows up when you upload an image.
7. **One missing declaration in the privacy guidelines** — that feature is simply unavailable in production.
8. **Test data not cleared** — review rejected.
9. **Forced login** — review rejected, and a poor experience.
10. **No empty/error states** — users see a blank screen and think it's broken.
