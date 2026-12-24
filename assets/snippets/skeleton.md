# 骨架屏（Skeleton）

> 比 loading 圈体验好得多：用户能在数据到达前看到页面结构，感知速度提升 30%+。

## page.wxml

```xml
<view class="page">
  <!-- 骨架屏：仅首次加载显示 -->
  <view wx:if="{{ loading && !list.length }}" class="skeleton">
    <view class="sk-header">
      <view class="sk-avatar sk-shimmer"></view>
      <view class="sk-header-right">
        <view class="sk-line w40 sk-shimmer"></view>
        <view class="sk-line w60 sk-shimmer"></view>
      </view>
    </view>

    <view class="sk-card" wx:for="{{ [1,2,3] }}" wx:key="*this">
      <view class="sk-thumb sk-shimmer"></view>
      <view class="sk-card-right">
        <view class="sk-line w80 sk-shimmer"></view>
        <view class="sk-line w50 sk-shimmer"></view>
      </view>
    </view>
  </view>

  <!-- 真实内容 -->
  <block wx:else>
    <view wx:for="{{ list }}" wx:key="id" class="item">{{ item.title }}</view>
  </block>
</view>
```

## page.wxss

```css
.skeleton { padding: 24rpx; }

/* 微光动画：比纯灰块高级得多 */
.sk-shimmer {
  background: linear-gradient(
    90deg,
    #f2f2f2 25%,
    #e8e8e8 37%,
    #f2f2f2 63%
  );
  background-size: 400% 100%;
  animation: sk-loading 1.4s ease infinite;
  border-radius: 8rpx;
}

@keyframes sk-loading {
  0%   { background-position: 100% 50%; }
  100% { background-position: 0 50%; }
}

.sk-header {
  display: flex;
  align-items: center;
  padding: 24rpx 0;
}

.sk-avatar {
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  flex-shrink: 0;
}

.sk-header-right {
  flex: 1;
  margin-left: 24rpx;
}

.sk-card {
  display: flex;
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 24rpx;
}

.sk-thumb {
  width: 200rpx;
  height: 200rpx;
  border-radius: 12rpx;
  flex-shrink: 0;
}

.sk-card-right {
  flex: 1;
  margin-left: 24rpx;
  padding-top: 12rpx;
}

.sk-line {
  height: 28rpx;
  margin-bottom: 20rpx;
}

.w40 { width: 40%; }
.w50 { width: 50%; }
.w60 { width: 60%; }
.w80 { width: 80%; }
```

## 使用原则

| 原则 | 说明 |
|---|---|
| 只在首次加载显示 | 再次刷新用下拉刷新指示器，别闪骨架 |
| 结构要接近真实布局 | 否则数据到位时会跳动 |
| 不要用骨架屏替代真实内容 | 数据为空时要走空态，不是骨架 |
| 别忘了超时兜底 | 加载超过 10 秒视为失败，走错误态 |

```js
// 超时兜底
const timer = setTimeout(() => {
  if (this.data.loading) {
    this.setData({ loading: false, error: true })
  }
}, 10000)

// 请求结束后清掉
clearTimeout(timer)
```
