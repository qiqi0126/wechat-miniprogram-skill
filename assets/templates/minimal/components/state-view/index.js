Component({
  options: {
    styleIsolation: 'apply-shared'
  },

  properties: {
    // loading | empty | error
    type: {
      type: String,
      value: 'empty'
    },
    text: {
      type: String,
      value: ''
    },
    // 是否显示重试按钮 | Whether to show the retry button
    showRetry: {
      type: Boolean,
      value: true
    }
  },

  data: {
    displayText: ''
  },

  observers: {
    'type, text'(type, text) {
      if (text) {
        this.setData({ displayText: text })
        return
      }
      const map = {
        loading: '加载中...',
        empty: '暂无数据',
        error: '加载失败，请检查网络'
      }
      this.setData({ displayText: map[type] || '暂无数据' })
    }
  },

  methods: {
    onRetry() {
      this.triggerEvent('retry')
    }
  }
})
