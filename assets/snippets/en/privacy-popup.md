# Privacy Authorization Popup (Complete Implementation)

> Prerequisite: the corresponding information types must already be declared in the User Privacy Protection Guidelines in the Mini Program admin console. Undeclared APIs will not work even if called.

## page.wxml

```xml
<view wx:if="{{ showPrivacy }}" class="privacy-mask" catchtouchmove="noop">
  <view class="privacy-box">
    <view class="privacy-title">隐私保护提示</view>
    <view class="privacy-content">
      在使用我们的服务前，请阅读并同意
      <text class="privacy-link" bindtap="openContract">《{{ privacyContractName }}》</text>。
      我们仅在实现具体功能时请求必要的信息。
    </view>
    <button
      class="privacy-btn"
      open-type="agreePrivacyAuthorization"
      bindagreeprivacyauthorization="onAgree"
    >同意并继续</button>
    <button class="privacy-btn-plain" bindtap="onReject">暂不使用</button>
  </view>
</view>
```

## page.js

```js
Page({
  data: {
    showPrivacy: false,
    privacyContractName: '隐私保护指引'
  },

  onLoad() {
    this.checkPrivacy()
  },

  checkPrivacy() {
    if (!wx.getPrivacySetting) return   // Base library too old; skip directly

    wx.getPrivacySetting({
      success: (res) => {
        this.setData({
          showPrivacy: res.needAuthorization,
          privacyContractName: res.privacyContractName || '隐私保护指引'
        })
        if (!res.needAuthorization) this.init()
      },
      fail: () => this.init()
    })
  },

  openContract() {
    wx.openPrivacyContract({
      fail: () => wx.showToast({ title: '打开失败', icon: 'none' })
    })
  },

  onAgree() {
    this.setData({ showPrivacy: false })
    this.init()
  },

  onReject() {
    wx.showModal({
      title: '提示',
      content: '拒绝后将无法使用相关功能，你可以随时重新阅读并同意',
      confirmText: '重新阅读',
      confirmColor: '#07c160',
      success: (r) => {
        if (r.confirm) return this.openContract()
        // Optional: go back to the previous page or exit
        wx.navigateBack({ delta: 1, fail: () => wx.reLaunch({ url: '/pages/index/index' }) })
      }
    })
  },

  init() {
    // Privacy has been authorized; continue initializing the business logic
  },

  noop() {}
})
```

## page.wxss

```css
.privacy-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: flex-end;
  z-index: 9999;
}

.privacy-box {
  width: 100%;
  background: #fff;
  border-radius: 24rpx 24rpx 0 0;
  padding: 48rpx 40rpx calc(40rpx + env(safe-area-inset-bottom));
}

.privacy-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #1a1a1a;
  text-align: center;
}

.privacy-content {
  margin: 32rpx 0 48rpx;
  font-size: 28rpx;
  color: #3d3d3d;
  line-height: 1.8;
}

.privacy-link { color: #576b95; }

.privacy-btn {
  height: 88rpx;
  line-height: 88rpx;
  border-radius: 9999rpx;
  background: #07c160;
  color: #fff;
  font-size: 32rpx;
}

.privacy-btn-plain {
  margin-top: 16rpx;
  height: 88rpx;
  line-height: 88rpx;
  background: transparent;
  color: #888;
  font-size: 28rpx;
}
```

## Coupled with the Phone Number Button (Base Library 2.32.3+)

```xml
<button
  open-type="getPhoneNumber|agreePrivacyAuthorization"
  bindgetphonenumber="onGetPhone"
  bindagreeprivacyauthorization="onAgree"
>同意隐私协议并授权手机号</button>
```

## Checklist

- [ ] Show the popup only when it is needed, not as soon as the user enters the Mini Program
- [ ] Provide a "View Privacy Agreement" entry
- [ ] Basic features remain available after rejection (or provide a clear explanation)
- [ ] Also provide a privacy agreement entry on the settings page
- [ ] The information types declared in the admin console match what the code actually calls
