# Skeleton Screen

> Much better experience than a loading spinner: users see the page structure before the data arrives, perceiving a 30%+ speedup.

## page.wxml

```xml
<view class="page">
  <!-- Skeleton screen: shown only on first load -->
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

  <!-- Real content -->
  <block wx:else>
    <view wx:for="{{ list }}" wx:key="id" class="item">{{ item.title }}</view>
  </block>
</view>
```

## page.wxss

```css
.skeleton { padding: 24rpx; }

/* Shimmer animation: much more polished than plain gray blocks */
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

## Usage principles

| Principle | Explanation |
|---|---|
| Show only on first load | Use the pull-to-refresh indicator for subsequent refreshes; don't flash the skeleton |
| Structure should closely match the real layout | Otherwise the content jumps when the data arrives |
| Don't use the skeleton screen in place of real content | When data is empty, show the empty state, not a skeleton |
| Don't forget a timeout fallback | Loading for more than 10 seconds counts as a failure; show the error state |

```js
// Timeout fallback
const timer = setTimeout(() => {
  if (this.data.loading) {
    this.setData({ loading: false, error: true })
  }
}, 10000)

// Clear it after the request finishes
clearTimeout(timer)
```
