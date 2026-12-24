# Canvas 2D 生成分享海报

> 注意：绘制网络图片需要域名在 `downloadFile` 白名单内（严格说 canvas 拉图走的是网络请求）。

## page.wxml

```xml
<canvas type="2d" id="poster" class="poster-canvas"></canvas>
<button class="btn" bindtap="onGenerate">生成海报</button>
<image wx:if="{{ posterUrl }}" src="{{ posterUrl }}" mode="widthFix" class="preview" />
<button wx:if="{{ posterUrl }}" class="btn" bindtap="onSave">保存到相册</button>
```

## page.wxss

```css
.poster-canvas {
  width: 750rpx;
  height: 1200rpx;
  /* 放在屏幕外，避免用户看到绘制过程 */
  position: fixed;
  left: -9999rpx;
  top: 0;
}
.preview { width: 100%; }
```

## page.js

```js
Page({
  data: {
    posterUrl: ''
  },

  onGenerate() {
    wx.showLoading({ title: '生成中', mask: true })

    const query = this.createSelectorQuery()
    query.select('#poster').fields({ node: true, size: true }).exec(async (res) => {
      if (!res || !res[0]) {
        wx.hideLoading()
        return wx.showToast({ title: '初始化失败', icon: 'none' })
      }

      const canvas = res[0].node
      const ctx = canvas.getContext('2d')
      const dpr = (wx.getWindowInfo().pixelRatio) || 2
      const W = res[0].width
      const H = res[0].height

      canvas.width = W * dpr
      canvas.height = H * dpr
      ctx.scale(dpr, dpr)

      try {
        await this.draw(ctx, canvas, W, H)
        const tempPath = await this.toTempFile(canvas, W, H)
        this.setData({ posterUrl: tempPath })
      } catch (e) {
        wx.showToast({ title: '生成失败', icon: 'none' })
      } finally {
        wx.hideLoading()
      }
    })
  },

  async draw(ctx, canvas, W, H) {
    // 背景
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, W, H)

    // 主图（网络图片必须等 onload）
    const img = canvas.createImage()
    await new Promise((resolve, reject) => {
      img.onload = resolve
      img.onerror = reject
      img.src = 'https://cdn.example.com/cover.jpg'
    })
    ctx.drawImage(img, 0, 0, W, W * 0.75)

    // 文字
    ctx.fillStyle = '#1a1a1a'
    ctx.font = 'bold 40px sans-serif'
    ctx.fillText('这是海报标题', 40, W * 0.75 + 80)

    ctx.fillStyle = '#888888'
    ctx.font = '28px sans-serif'
    ctx.fillText('副标题或说明文字', 40, W * 0.75 + 140)

    // 二维码（放右下）
    const qr = canvas.createImage()
    await new Promise((resolve, reject) => {
      qr.onload = resolve
      qr.onerror = reject
      qr.src = 'https://cdn.example.com/qrcode.png'
    })
    ctx.drawImage(qr, W - 220, H - 260, 160, 160)

    ctx.fillStyle = '#bbbbbb'
    ctx.font = '22px sans-serif'
    ctx.fillText('长按识别小程序码', W - 260, H - 60)
  },

  toTempFile(canvas, W, H) {
    return new Promise((resolve, reject) => {
      wx.canvasToTempFilePath({
        canvas,
        x: 0,
        y: 0,
        width: W,
        height: H,
        destWidth: W * 2,
        destHeight: H * 2,
        fileType: 'png',
        success: (r) => resolve(r.tempFilePath),
        fail: reject
      })
    })
  },

  onSave() {
    const filePath = this.data.posterUrl
    if (!filePath) return

    wx.saveImageToPhotosAlbum({
      filePath,
      success: () => wx.showToast({ title: '已保存到相册', icon: 'success' }),
      fail: (err) => {
        const msg = (err && err.errMsg) || ''
        if (msg.indexOf('auth deny') > -1 || msg.indexOf('authorize') > -1) {
          wx.showModal({
            title: '需要相册权限',
            content: '请在设置中开启保存到相册的权限',
            confirmText: '去设置',
            success: (r) => { if (r.confirm) wx.openSetting() }
          })
        } else if (msg.indexOf('cancel') === -1) {
          wx.showToast({ title: '保存失败', icon: 'none' })
        }
      }
    })
  },

  onShareAppMessage() {
    return { title: '分享标题', path: '/pages/index/index' }
  }
})
```

## 关键坑

| 坑 | 原因 | 解决 |
|---|---|---|
| 导出空白 | 图片未加载完就导出 | 等 `img.onload` |
| 图片变形 | 宽高比不对 | 按比例算绘制尺寸 |
| 导出模糊 | 未乘 dpr | `canvas.width = W * dpr` 且 `ctx.scale(dpr, dpr)` |
| 跨域图失败 | 域名未配 | 加入 `downloadFile` 白名单 |
| 安卓上字体偏大 | 字体单位 | 用 `px` 而非 `rpx` |
| 保存失败 | 相册权限 | `openSetting` 引导 |
