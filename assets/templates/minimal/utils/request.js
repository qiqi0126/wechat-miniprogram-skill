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

/**
 * 统一请求封装 | Unified request wrapper
 * @param {Object} options
 * @param {string} options.url 相对路径或完整 URL | Relative path or full URL
 * @param {string} [options.method]
 * @param {Object} [options.data]
 * @param {Object} [options.header]
 * @param {boolean} [options.silent] 静默：不弹 toast | Silent: do not show a toast
 * @param {number} [options.retry] 网络错误重试次数 | Number of retries on network errors
 * @param {boolean} [options.loading] 是否显示 loading | Whether to show a loading indicator
 */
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

        // 登录态失效：重登一次后重放 | Login state expired: re-login once and replay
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
        const retryable = /timeout|ERR_|fail/.test(msg)

        if (retryable && attempt < retry) {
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

module.exports = request
