# 16 · Design and Interaction

## I. Sizes and Units

| Item | Specification |
|---|---|
| Design file | Based on **750px width** (2x assets for iPhone 6) |
| Implementation unit | `rpx` (750rpx = screen width) |
| Tap target | ≥ 88rpx (about 44px) |
| Body font size | 28–32rpx (14–16px) |
| Secondary text | ≥ 24rpx (12px) |
| Page left/right margin | 24rpx or 32rpx |
| Card corner radius | 12–24rpx |
| Divider | 1px or 2rpx |

**Don't**: use `px` for layout (misaligned on large screens), or set font sizes in `rpx` with no cap (huge text on large screens).

---

## II. Design Tokens (Copy Straight into app.wxss)

```css
page {
  /* Brand colors */
  --brand: #07c160;          /* WeChat green; use sparingly, easily looks official */
  --brand-dark: #06ad56;
  --brand-light: #e7f8ef;

  /* Semantic colors */
  --danger: #fa5151;
  --warning: #ffc300;
  --success: #07c160;
  --link: #576b95;

  /* Text */
  --text-1: #1a1a1a;         /* Primary heading */
  --text-2: #3d3d3d;         /* Body text */
  --text-3: #888888;         /* Secondary */
  --text-4: #bbbbbb;         /* Placeholder */

  /* Backgrounds */
  --bg-page: #f5f6f7;
  --bg-card: #ffffff;
  --bg-mask: rgba(0, 0, 0, 0.5);

  /* Borders */
  --border: #e5e5e5;
  --border-light: #f0f0f0;

  /* Corner radius */
  --radius-sm: 8rpx;
  --radius: 16rpx;
  --radius-lg: 24rpx;
  --radius-full: 9999rpx;

  /* Spacing (multiples of 4) */
  --gap-xs: 8rpx;
  --gap-sm: 16rpx;
  --gap: 24rpx;
  --gap-lg: 32rpx;
  --gap-xl: 48rpx;

  /* Shadows */
  --shadow-sm: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);
  --shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08);
  --shadow-lg: 0 8rpx 32rpx rgba(0, 0, 0, 0.12);

  /* Font sizes */
  --fs-xs: 22rpx;
  --fs-sm: 24rpx;
  --fs-base: 28rpx;
  --fs-md: 32rpx;
  --fs-lg: 36rpx;
  --fs-xl: 44rpx;
  --fs-xxl: 56rpx;
}
```

Usage: `color: var(--text-2);`

---

## III. Layout Principles

### 3.1 Use flex, Avoid Absolute Positioning

```css
.row { display: flex; align-items: center; justify-content: space-between; }
.col { display: flex; flex-direction: column; }
.flex-1 { flex: 1; min-width: 0; }   /* min-width: 0 prevents text overflow from breaking the layout */
```

**`min-width: 0`** is essential for ellipsis on long text:

```css
.ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}
.ellipsis-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
```

### 3.2 Safe Areas

```css
.safe-bottom { padding-bottom: env(safe-area-inset-bottom); }
.fixed-bottom {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
}
```

A full-screen iPhone has a 34px Home Indicator at the bottom; if you don't account for it, it will cover your content.

### 3.3 Scrollable Areas

```css
.page { height: 100vh; display: flex; flex-direction: column; }
.header { flex-shrink: 0; }
.content { flex: 1; height: 0; }   /* height: 0 is the key to making flex calculate correctly */
.bottom-bar { flex-shrink: 0; }
```

`height: 0` is not a typo; it is a common trick to make flex children shrink correctly.

---

## IV. Navigation Patterns

### 4.1 Native Navigation Bar (Recommended Default)

Configure `app.json` / `page.json`:

```json
{
  "navigationBarTitleText": "标题",
  "navigationBarBackgroundColor": "#ffffff",
  "navigationBarTextStyle": "black"
}
```

Pros: zero cost, adapts automatically, includes a back button and a capsule.
Cons: fixed styling.

### 4.2 Custom Navigation Bar

```json
{ "navigationStyle": "custom" }
```

You have to do it all yourself:

```js
// Compute once globally
const sys = wx.getWindowInfo()
const menu = wx.getMenuButtonBoundingClientRect()
const statusBarHeight = sys.statusBarHeight
const navHeight = menu.height + (menu.top - statusBarHeight) * 2
const menuRight = sys.windowWidth - menu.left   // space on the left for the capsule
```

```xml
<view class="nav" style="padding-top: {{ statusBarHeight }}px; height: {{ navHeight }}px;">
  <view class="nav-title">标题</view>
</view>
```

**Avoid**: the title overlapping the capsule (leave `menuRight + 8px` on the right).

### 4.3 When to Use a Custom Bar

- You need an immersive header image (product details, profile page)
- The navigation bar needs a search box or tab switcher
- You need a gradient background

In all other cases, use the native bar.

---

## V. Common Page Structure Templates

### 5.1 List Page

```
┌──────────────────┐
│ Search/filter bar │  sticky optional
├──────────────────┤
│ List item (image + text + actions) │  whole row tappable
│ List item        │
│ ...              │
├──────────────────┤
│ Loading / No more │
└──────────────────┘
```

Key points:
- Uniform list item height (visually tidy)
- The whole row is tappable (`hover-class` provides feedback)
- At the bottom, "No more" or a loading spinner
- The empty state has an illustration + a call-to-action button

### 5.2 Detail Page

```
┌──────────────────┐
│ Main image (swiper) │
│ Price/title/tags │
│ Spec selector    │
│ Rich-text details (rich-text) │
│ Related recommendations │
├──────────────────┤
│ Fixed bottom action bar │  safe-area aware
└──────────────────┘
```

### 5.3 Form Page

```
Labels left-aligned or top-aligned
Input height 88rpx
Error message below the input, red 24rpx
Submit button fixed at the bottom or at the end of the form
```

Key points:
- The input's `placeholder` states the format clearly ("Enter an 11-digit phone number")
- Real-time validation + on-blur validation
- The submit button shows loading + disabled while submitting
- Preserve the user's input if submission fails

### 5.4 Profile Page

```
Avatar + nickname + bio
Data overview (order count / favorites count)
Feature list (cell list with arrows)
Sign out
```

---

## VI. State Design (Easily Overlooked)

| State | Design |
|---|---|
| Loading | Skeleton screen (lists) / loading spinner (local) / button loading |
| No data | Illustration + a one-sentence explanation + one action button |
| Load failed | Explanation + retry button |
| No network | Top notification bar |
| No permission | Explanation + a button to go grant permission |
| Action succeeded | toast (auto-dismisses after 2 seconds) or an inline message |
| Action failed | toast + retry available |
| Destructive action | modal confirmation (red button) |
| Form error | Red text under the field, focus the first error |

**The empty state is mandatory**, and it should say "what to do next" rather than just "No data".

---

## VII. Interaction Feedback

| Scenario | Feedback |
|---|---|
| Button tap | `hover-class` darkens + slight scale |
| Loading > 300ms | Show loading |
| Loading > 1s | Show progress or a skeleton |
| Submit succeeded | toast / vibration / page navigation |
| Error | toast (concise) + an actionable hint |
| Pull down | Native pull-down refresh (requires `enablePullDownRefresh`) |
| Pull up to the end | "No more" |
| Long press | Show an action menu |

```xml
<view hover-class="btn-hover" hover-stay-time="100" bindtap="onTap">按钮</view>
```

```css
.btn-hover { opacity: 0.7; transform: scale(0.98); }
```

---

## VIII. Motion

| Scenario | Duration | Curve |
|---|---|---|
| Button feedback | 100ms | ease-out |
| Modal appearing | 200–300ms | cubic-bezier(0.4, 0, 0.2, 1) |
| Page transition | System default | — |
| List loading | 300ms fade-in | ease |
| Skeleton screen | 1.4s loop | ease-in-out |

Principles:
- Motion serves to "explain what happened", not to show off.
- Beyond 400ms, users perceive it as laggy.
- Use CSS transition/animation, not JS frame-by-frame.
- Respect the "Reduce Motion" system setting (optional).

---

## IX. Icons and Images

| Item | Specification |
|---|---|
| Icon format | png (small icons) or iconfont (for multicolor, use svg→png) |
| Size | 48×48 / 64×64 / 96×96 (at 3x) |
| tabBar icon | 81×81 png, < 40KB |
| Rounded avatar | `border-radius: 50%` |
| Image placeholder | A gray background or placeholder image before loading |
| Image aspect ratio | Unify list images at 1:1 or 4:3 to avoid layout jumps |

Mini Programs **do not support svg directly as an image src** (some versions support base64 svg); png or iconfont is recommended.

---

## X. Dark Mode

```json
// app.json
{ "darkmode": true, "themeLocation": "theme.json" }
```

```css
/* Using a media query */
@media (prefers-color-scheme: dark) {
  page {
    --bg-page: #121212;
    --bg-card: #1e1e1e;
    --text-1: #e5e5e5;
    --text-2: #cccccc;
    --text-3: #999999;
    --border: #333333;
  }
}
```

Key points:
- Don't use pure black `#000`; use `#121212`.
- Images with white backgrounds will glare in dark mode and need handling.
- Use `wx.onThemeChange` to listen for switching (if you need to adjust canvas drawing dynamically).

---

## XI. Accessibility

| Item | Requirement |
|---|---|
| Contrast | Body text ≥ 4.5:1, large text ≥ 3:1 |
| Tap target | ≥ 88rpx |
| Icon buttons | Add `aria-label` |
| Images | Add `aria-label` or `alt` |
| Font size | Support the system large font (don't hard-code heights that truncate text) |
| Color | Don't convey information by color alone (add an icon/text) |

Audits checks tap targets and contrast.

---

## XII. Visual Requirements for Review

Reviewers look at whether it "looks like a legitimate product":

- ❌ Placeholder text all over the screen (lorem ipsum, test)
- ❌ Blurry or stretched/deformed images
- ❌ Truncated or overlapping text
- ❌ Buttons styled like links, links styled like text
- ❌ Garish colors, extremely low contrast
- ❌ A page that is all plain text with no structure
- ✅ Clear visual hierarchy, whitespace, grouping
- ✅ Consistent icon style
- ✅ A sense of brand (consistent colors and fonts)

**Three things that quickly improve the look**: unify corner radii, unify spacing (multiples of 4/8), unify the color palette (no more than 3 primary colors).

---

## XIII. WeChat Design Resources

| Resource | Address |
|---|---|
| Mini Program Design Guidelines | https://developers.weixin.qq.com/miniprogram/design/ |
| WeUI Design Specifications | https://weui.io/ |
| WeUI Mini Program Component Library | https://github.com/Tencent/weui-wxss |
| TDesign Mini Program | https://tdesign.tencent.com/miniprogram/overview |
| Icon library (available) | iconfont.cn (mind the licensing) |

---

## XIV. Design Self-Check List

- [ ] All pages have loading, empty, and error states
- [ ] All buttons have tap feedback
- [ ] Long text has an ellipsis or wrapping strategy
- [ ] Images have fixed dimensions and placeholders
- [ ] Bottom fixed elements account for the safe area
- [ ] Inputs have placeholders and error messages
- [ ] Destructive actions require confirmation
- [ ] No more than 3 primary colors, spacing in multiples of 4
- [ ] Checked on both a small screen (iPhone SE) and a large screen (Pro Max)
- [ ] Not glaring in dark mode (if adapted)
- [ ] Font size no smaller than 24rpx
- [ ] Sufficient contrast
