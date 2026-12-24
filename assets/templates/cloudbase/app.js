const CLOUD_ENV = 'your-env-id'   // 替换成你的云开发环境 ID | Replace with your Cloud Development environment ID

App({
  globalData: {
    user: null
  },

  onLaunch() {
    if (!wx.cloud) {
      console.error('基础库版本过低，无法使用云能力（需 2.2.3+）')
      return
    }

    wx.cloud.init({
      env: CLOUD_ENV,
      traceUser: true
    })

    this.silentLogin()
  },

  async silentLogin() {
    try {
      const { result } = await wx.cloud.callFunction({ name: 'login' })
      this.globalData.user = result
      console.log('[app] 云登录成功', result)
    } catch (e) {
      console.warn('[app] 云登录失败', e)
    }
  }
})
