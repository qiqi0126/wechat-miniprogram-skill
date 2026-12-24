# 分页列表（下拉刷新 + 上拉加载 + 三态）

## page.js

```js
const api = require('../../services/xxx')

Page({
  data: {
    list: [],
    page: 1,
    pageSize: 10,
    hasMore: true,
    loading: false,
    error: false,
    firstLoaded: false
  },

  onLoad() {
    this.load({ reset: true })
  },

  onPullDownRefresh() {
    this.load({ reset: true }).finally(() => wx.stopPullDownRefresh())
  },

  onReachBottom() {
    if (this.data.loading || !this.data.hasMore) return
    this.load({ reset: false })
  },

  onRetry() {
    this.load({ reset: this.data.list.length === 0 })
  },

  async load({ reset }) {
    if (this.data.loading) return

    this.setData({ loading: true, error: false })

    try {
      const page = reset ? 1 : this.data.page + 1
      const res = await api.getList({ page, pageSize: this.data.pageSize })
      const incoming = (res && res.list) || []
      const list = reset ? incoming : this.data.list.concat(incoming)

      this.setData({
        list,
        page,
        hasMore: incoming.length >= this.data.pageSize && (res.hasMore !== false),
        firstLoaded: true
      })
    } catch (e) {
      if (reset) this.setData({ list: [] })
      this.setData({ error: true, firstLoaded: true })
    } finally {
      this.setData({ loading: false })
    }
  }
})
```

## page.wxml

```xml
<view class="page">
  <state-view wx:if="{{ loading && !list.length }}" type="loading" />
  <state-view wx:elif="{{ error && !list.length }}" type="error" bindretry="onRetry" />
  <state-view wx:elif="{{ firstLoaded && !list.length }}" type="empty" bindretry="onRetry" />

  <view wx:else class="list">
    <view wx:for="{{ list }}" wx:key="id" class="item">{{ item.title }}</view>

    <view class="footer">
      <text wx:if="{{ loading }}">加载中...</text>
      <text wx:elif="{{ !hasMore }}">没有更多了</text>
    </view>
  </view>
</view>
```

## 要点

- `loading` 锁防止重复请求。
- `hasMore` 由「返回条数是否等于 pageSize」判断，比后端给的字段更可靠（两者结合最稳）。
- 刷新时 `reset: true` 会重置 page，但**不要**清空列表再加载（会闪白），直接替换。
- 空态与错误态要区分：错误态给「重新加载」，空态给「刷新一下」或引导操作。
- 长列表（> 300 条）考虑只保留最近 N 条，避免 `setData` 过大。
