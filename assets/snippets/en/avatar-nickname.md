# Avatar and Nickname Filling

> `wx.getUserInfo` / `wx.getUserProfile` can no longer retrieve the real avatar and nickname. Now they can only be filled in by the user.

## page.wxml

```xml
<view class="profile">
  <!-- Avatar: use button's chooseAvatar -->
  <button class="avatar-btn" open-type="chooseAvatar" bindchooseavatar="onChooseAvatar">
    <image wx:if="{{ avatarUrl }}" class="avatar" src="{{ avatarUrl }}" mode="aspectFill" />
    <view wx:else class="avatar avatar-placeholder">点击设置</view>
  </button>

  <!-- Nickname: input's type="nickname" — WeChat brings up the nickname keyboard -->
  <input
    class="nickname-input"
    type="nickname"
    value="{{ nickname }}"
    placeholder="请输入昵称"
    bindblur="onNicknameBlur"
    bindconfirm="onNicknameBlur"
  />
</view>
```

## page.js

```js
const request = require('../../utils/request')

Page({
  data: {
    avatarUrl: '',
    nickname: ''
  },

  // Avatar: returns a temporary path, which must be uploaded to your own server
  async onChooseAvatar(e) {
    const { avatarUrl } = e.detail
    if (!avatarUrl) return

    // Show it locally first to improve perceived speed
    this.setData({ avatarUrl })

    try {
      const url = await this.uploadAvatar(avatarUrl)
      this.setData({ avatarUrl: url })          // switch to the permanent URL
      await request.post('/api/user/profile', { avatar: url })
      wx.showToast({ title: '头像已更新', icon: 'success' })
    } catch (err) {
      this.setData({ avatarUrl: '' })
      wx.showToast({ title: '上传失败，请重试', icon: 'none' })
    }
  },

  uploadAvatar(tempPath) {
    const { getEnv } = require('../../config/env')
    const auth = require('../../utils/auth')

    return new Promise((resolve, reject) => {
      wx.uploadFile({
        url: `${getEnv().baseURL}/api/upload/avatar`,
        filePath: tempPath,
        name: 'file',
        header: { Authorization: `Bearer ${auth.getToken()}` },
        success: (res) => {
          try {
            const data = JSON.parse(res.data)       // uploadFile returns a string
            if (data.code === 0) resolve(data.data.url)
            else reject(data)
          } catch (e) {
            reject(e)
          }
        },
        fail: reject
      })
    })
  },

  // Nickname: read the value on blur (bindinput is unreliable on some devices)
  async onNicknameBlur(e) {
    const nickname = (e.detail.value || '').trim()
    if (!nickname) return
    if (nickname === this.data.nickname) return

    // Front-end length limit
    if (nickname.length > 20) {
      return wx.showToast({ title: '昵称不能超过 20 个字', icon: 'none' })
    }

    try {
      await request.post('/api/user/profile', { nickname })
      this.setData({ nickname })
      wx.showToast({ title: '昵称已更新', icon: 'success' })
    } catch (err) {
      wx.showToast({ title: '保存失败', icon: 'none' })
    }
  }
})
```

## Key points

| Point | Explanation |
|---|---|
| `avatarUrl` is a temporary path | It expires when the page closes, so it **must be uploaded** |
| Upload domain | Must be configured as a legal `uploadFile` domain |
| `res.data` is a string | Must call `JSON.parse` |
| Nickname validation | Length limit on the front end, sensitive-word check on the backend (`msgSecCheck`) |
| Nickname keyboard | Only `type="nickname"` shows the "Use WeChat nickname" shortcut |
| Cannot be obtained automatically | The user must actively tap or type |

## Why you can't use getUserProfile

After 2022-10-25, WeChat revoked this capability; it returns "微信用户" plus a gray default avatar. Calling it again will not return real data, and may be judged as "fake user information".
