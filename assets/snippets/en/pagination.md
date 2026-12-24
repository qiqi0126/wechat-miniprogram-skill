# Paginated List (Pull-to-Refresh + Load More + Three States)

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

## Key Points

- The `loading` lock prevents duplicate requests.
- `hasMore` is determined by whether the number of returned items equals pageSize, which is more reliable than the field provided by the backend (combining both is the most robust).
- On refresh, `reset: true` resets page, but **do not** clear the list before loading (this causes a white flash); replace it directly.
- Distinguish the empty state from the error state: the error state offers "Reload", while the empty state offers "Refresh" or a guiding action.
- For long lists (> 300 items), consider keeping only the most recent N items to avoid an oversized `setData`.
