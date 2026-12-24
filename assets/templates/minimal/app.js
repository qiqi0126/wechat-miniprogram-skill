const { getEnv } = require('./config/env')
const auth = require('./utils/auth')

App({
  globalData: {
    user: null,
    env: null,
    systemInfo: null,
    startTime: Date.now()
  },

  onLaunch() {
    this.globalData.env = getEnv()
    this.initSystemInfo()
    this.checkUpdate()

    // 静默登录：不阻塞首屏，失败也不影响浏览 | Silent login: does not block first paint; failure does not affect browsing
    auth.login().then((user) => {
      this.globalData.user = user
    }).catch((e) => {
      console.warn('[app] 静默登录失败', e && e.errMsg)
    })
  },

  onShow() {},

  onHide() {},

  onError(err) {
    console.error('[app] onError', err)
    // 生产环境在这里接上报 | Hook up reporting here in production
  },

  onUnhandledRejection(res) {
    console.error('[app] unhandledRejection', res && res.reason)
  },

  onPageNotFound(res) {
    console.warn('[app] 页面不存在', res.path)
    wx.reLaunch({ url: '/pages/index/index' })
  },

  initSystemInfo() {
    const info = {}
    if (wx.getWindowInfo) info.window = wx.getWindowInfo()
    if (wx.getDeviceInfo) info.device = wx.getDeviceInfo()
    if (wx.getAppBaseInfo) info.app = wx.getAppBaseInfo()
    if (!info.window && wx.getSystemInfoSync) info.window = wx.getSystemInfoSync()
    this.globalData.systemInfo = info.window || {}
  },

  checkUpdate() {
    if (!wx.canIUse('getUpdateManager')) return
    const um = wx.getUpdateManager()
    um.onUpdateReady(() => {
      wx.showModal({
        title: '更新提示',
        content: '新版本已准备好，是否重启应用？',
        success: (r) => {
          if (r.confirm) um.applyUpdate()
        }
      })
    })
    um.onUpdateFailed(() => {
      wx.showModal({
        title: '更新失败',
        content: '请删除小程序后重新搜索打开',
        showCancel: false
      })
    })
  }
})
