Page({
  data: {
    loading: true,
    user: null,
    count: 0,
    error: ''
  },

  onLoad() {
    this.loadUser()
    this.countTodos()
  },

  async loadUser() {
    try {
      const { result } = await wx.cloud.callFunction({ name: 'login' })
      this.setData({ user: result, loading: false })
    } catch (e) {
      this.setData({ error: '云函数调用失败：请检查环境 ID 与云函数是否已上传', loading: false })
    }
  },

  // 演示数据库读取（集合与权限需先在控制台创建配置） | Demo database read (create and configure the collection and permissions in the console first)
  async countTodos() {
    try {
      const db = wx.cloud.database()
      const { total } = await db.collection('todos').count()
      this.setData({ count: total })
    } catch (e) {
      // 集合不存在时忽略 | Ignore when the collection does not exist
    }
  },

  async addTodo() {
    try {
      const db = wx.cloud.database()
      await db.collection('todos').add({
        data: { title: '云开发示例任务', done: false, createdAt: new Date() }
      })
      wx.showToast({ title: '已添加', icon: 'success' })
      this.countTodos()
    } catch (e) {
      wx.showToast({ title: '添加失败（检查集合权限）', icon: 'none' })
    }
  }
})
