// 演示用数据源。接真实后端时，改成 utils/request 调用即可。 | Demo data source. When connecting a real backend, switch to utils/request calls.
const MOCK = [
  { id: 1, title: '第一条示例数据', desc: '这是模板自带的演示列表，接入真实接口后请删除本文件。' },
  { id: 2, title: '三态处理示例', desc: '页面包含加载中、空数据、加载失败三种状态。' },
  { id: 3, title: '分页示例', desc: '下拉刷新与上拉加载均已实现。' },
  { id: 4, title: '请求封装示例', desc: '见 utils/request.js，含 401 重登与重试。' },
  { id: 5, title: '设计 token 示例', desc: '见 app.wxss 中的 CSS 变量。' }
]

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function getList({ page = 1, pageSize = 10 } = {}) {
  await delay(600)
  // 第一页返回全部，后续页返回空（用于演示「没有更多了」） | Return everything on the first page and empty results on later pages (to demo "no more data")
  if (page > 1) return { list: [], hasMore: false }
  return { list: MOCK, hasMore: false }
}

module.exports = { getList }
