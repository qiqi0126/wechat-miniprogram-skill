/**
 * 统一请求封装 | Unified request wrapper
 * 放置位置：utils/request.js | Where to place: utils/request.js
 * 依赖：config/env.js、utils/auth.js | Depends on: config/env.js, utils/auth.js
 *
 * 能力： | Capabilities:
 *  1. 多环境 baseURL | 1. Multi-environment baseURL
 *  2. 自动注入 token | 2. Automatic token injection
 *  3. 401 自动重新登录 + 重放一次 | 3. Auto re-login on 401 + replay once
 *  4. 业务码统一处理（约定 code === 0 成功） | 4. Unified business-code handling (code === 0 means success)
 *  5. 网络错误自动重试（指数退避） | 5. Auto retry on network errors (exponential backoff)
 *  6. 统一 toast（可用 silent 关闭） | 6. Unified toast (can be disabled with silent)
 */
const { getEnv } = require('../config/env')
const auth = require('./auth')

const DEFAULT_TIMEOUT = 15000

function toast(title) {
  wx.showToast({ title, icon: 'none', duration: 2000 })
}

function buildUrl(url) {
  if (/^https?:\/\//.test(url)) return url
  return getEnv().baseURL + url
}

let refreshing = null

function ensureLogin() {
  if (refreshing) return refreshing
  refreshing = auth.login().finally(() => {
    refreshing = null
  })
  return refreshing
}

function request(options = {}) {
  const {
    url,
    method = 'GET',
    data,
    header = {},
    silent = false,
    retry = 0,
    loading = false,
    timeout = DEFAULT_TIMEOUT
  } = options

  if (loading) wx.showLoading({ title: '加载中', mask: true })

  const send = (attempt) => new Promise((resolve, reject) => {
    const token = auth.getToken()

    wx.request({
      url: buildUrl(url),
      method,
      data,
      timeout,
      header: {
        'content-type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...header
      },
      success: async (res) => {
        if (loading) wx.hideLoading()

        if (res.statusCode === 401) {
          if (attempt > 0) {
            auth.clearAuth()
            return reject({ code: 401, msg: '登录已失效' })
          }
          try {
            await ensureLogin()
            return resolve(await send(attempt + 1))
          } catch (e) {
            auth.clearAuth()
            return reject(e)
          }
        }

        if (res.statusCode < 200 || res.statusCode >= 300) {
          if (!silent) toast(`服务异常(${res.statusCode})`)
          return reject({ code: res.statusCode, msg: '服务异常' })
        }

        const body = res.data
        if (body && typeof body.code !== 'undefined' && body.code !== 0) {
          if (!silent) toast(body.msg || '请求失败')
          return reject(body)
        }
        resolve(body)
      },
      fail: (err) => {
        if (loading) wx.hideLoading()

        const msg = (err && err.errMsg) || ''
        if (/timeout|ERR_|fail/.test(msg) && attempt < retry) {
          return setTimeout(() => {
            send(attempt + 1).then(resolve).catch(reject)
          }, 300 * (attempt + 1))
        }

        if (!silent) {
          toast(msg.indexOf('timeout') > -1 ? '请求超时，请重试' : '网络异常，请检查网络')
        }
        reject(err)
      }
    })
  })

  return send(0)
}

request.get = (url, data, opts) => request({ url, method: 'GET', data, ...opts })
request.post = (url, data, opts) => request({ url, method: 'POST', data, ...opts })
request.put = (url, data, opts) => request({ url, method: 'PUT', data, ...opts })
request.del = (url, data, opts) => request({ url, method: 'DELETE', data, ...opts })

module.exports = request
