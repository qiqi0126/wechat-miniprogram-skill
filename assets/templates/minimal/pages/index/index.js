const demoApi = require('../../services/demo')

Page({
  data: {
    list: [],
    page: 1,
    hasMore: true,
    loading: false,
    error: false
  },

  onLoad() {
    this.fetchList({ reset: true })
  },

  onPullDownRefresh() {
    this.fetchList({ reset: true }).finally(() => wx.stopPullDownRefresh())
  },

  onReachBottom() {
    if (this.data.loading || !this.data.hasMore) return
    this.fetchList({ reset: false })
  },

  async fetchList({ reset }) {
    if (this.data.loading) return

    this.setData({ loading: true, error: false })

    try {
      const page = reset ? 1 : this.data.page + 1
      const res = await demoApi.getList({ page })
      const list = reset ? res.list : this.data.list.concat(res.list)

      this.setData({
        list,
        page,
        hasMore: res.hasMore && res.list.length > 0
      })
    } catch (e) {
      if (reset) this.setData({ list: [] })
      this.setData({ error: true })
    } finally {
      this.setData({ loading: false })
    }
  },

  onRetry() {
    this.fetchList({ reset: this.data.list.length === 0 })
  },

  onItemTap(e) {
    const { id, title } = e.currentTarget.dataset
    wx.showToast({ title: `点击了：${title}`, icon: 'none' })
  },

  onShareAppMessage() {
    return {
      title: '我的小程序',
      path: '/pages/index/index'
    }
  }
})
