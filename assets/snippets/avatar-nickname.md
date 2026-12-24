# 头像昵称填写能力

> `wx.getUserInfo` / `wx.getUserProfile` 已不能获取真实头像昵称。现在只能由用户主动填写。

## page.wxml

```xml
<view class="profile">
  <!-- 头像：用 button 的 chooseAvatar -->
  <button class="avatar-btn" open-type="chooseAvatar" bindchooseavatar="onChooseAvatar">
    <image wx:if="{{ avatarUrl }}" class="avatar" src="{{ avatarUrl }}" mode="aspectFill" />
    <view wx:else class="avatar avatar-placeholder">点击设置</view>
  </button>

  <!-- 昵称：input 的 type="nickname"，微信会唤起昵称键盘 -->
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

  // 头像：返回的是临时路径，必须上传到自己的服务器
  async onChooseAvatar(e) {
    const { avatarUrl } = e.detail
    if (!avatarUrl) return

    // 本地先展示，提升感知
    this.setData({ avatarUrl })

    try {
      const url = await this.uploadAvatar(avatarUrl)
      this.setData({ avatarUrl: url })          // 换成永久地址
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
            const data = JSON.parse(res.data)       // uploadFile 返回字符串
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

  // 昵称：blur 时取值（部分机型 bindinput 不可靠）
  async onNicknameBlur(e) {
    const nickname = (e.detail.value || '').trim()
    if (!nickname) return
    if (nickname === this.data.nickname) return

    // 前端长度限制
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

## 关键点

| 事 | 说明 |
|---|---|
| `avatarUrl` 是临时路径 | 页面关闭即失效，**必须上传** |
| 上传域名 | 要配 `uploadFile` 合法域名 |
| `res.data` 是字符串 | 必须 `JSON.parse` |
| 昵称校验 | 前端限长，后端做敏感词（`msgSecCheck`） |
| 昵称键盘 | `type="nickname"` 才有「使用微信昵称」快捷入口 |
| 不能自动获取 | 必须用户主动点击/输入 |

## 为什么不能用 getUserProfile

2022-10-25 后微信回收了该能力，返回的是「微信用户」+ 灰色默认头像。继续调用不会有真实数据，还可能被判「虚假用户信息」。
