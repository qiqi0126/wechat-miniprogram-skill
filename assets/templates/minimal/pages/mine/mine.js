const auth = require('../../utils/auth')

Page({
  data: {
    user: null,
    logging: false
  },

  onShow() {
    this.setData({ user: auth.getUser() })
  },

  // ---- 头像昵称填写（替代已下线的 getUserProfile）---- | Avatar and nickname form (replaces the deprecated getUserProfile)
  onChooseAvatar(e) {
    const { avatarUrl } = e.detail
    // 临时路径必须上传到自己的服务器，这里仅演示取值 | The temporary path must be uploaded to your own server; this only demonstrates reading the value
    console.log('[mine] 选择的头像临时路径', avatarUrl)
    wx.showToast({ title: '已选择头像（请接入上传）', icon: 'none' })
  },

  onNicknameInput(e) {
    // type="nickname" 的输入框，blur 时取值更可靠 | For an input with type="nickname", reading the value on blur is more reliable
    const nickname = (e.detail.value || '').trim()
    if (!nickname) return
    // user 可能为 null，必须整体赋值，不能直接写 'user.nickname' | user may be null; assign the whole object instead of writing 'user.nickname' directly
    this.setData({ user: { ...(this.data.user || {}), nickname } })
  },

  // ---- 手机号（计费能力，0.03 元/次，注意额度）---- | Phone number (paid capability, CNY 0.03 per call; watch your quota)
  async onGetPhone(e) {
    const { code, errno } = e.detail || {}

    if (errno === 1400001) {
      return wx.showToast({ title: '次数已达上限，请稍后再试', icon: 'none' })
    }
    if (!code) {
      return wx.showToast({ title: '已取消', icon: 'none' })
    }

    // 真实项目：把 code 发给后端，由后端调 phonenumber.getPhoneNumber 换手机号 | In a real project: send code to your backend, which calls phonenumber.getPhoneNumber to exchange it for the phone number
    console.log('[mine] 手机号动态令牌', code)
    wx.showToast({ title: '请接入后端换取手机号', icon: 'none' })
  },

  // ---- 退出 / 注销 ---- | Logout / account deletion
  onLogout() {
    wx.showModal({
      title: '确认退出',
      content: '退出后需要重新登录',
      success: (r) => {
        if (!r.confirm) return
        auth.clearAuth()
        this.setData({ user: null })
        wx.showToast({ title: '已退出', icon: 'none' })
      }
    })
  },

  onDeleteAccount() {
    wx.showModal({
      title: '注销账号',
      content: '注销后所有数据将被删除且不可恢复',
      confirmText: '继续注销',
      confirmColor: '#fa5151',
      success: (r) => {
        if (!r.confirm) return
        // 真实项目：跳转注销确认页，走验证码校验 + 服务端标记 | In a real project: navigate to a deletion confirmation page with verification-code validation + server-side marking
        wx.showToast({ title: '请接入注销流程', icon: 'none' })
      }
    })
  },

  onOpenPrivacy() {
    wx.openPrivacyContract({
      fail: () => wx.showToast({ title: '暂未配置隐私指引', icon: 'none' })
    })
  }
})
