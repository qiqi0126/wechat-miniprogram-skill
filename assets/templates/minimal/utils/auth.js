const TOKEN_KEY = 'mp_token'
const USER_KEY = 'mp_user'

function getToken() {
  return wx.getStorageSync(TOKEN_KEY) || ''
}

function setToken(token) {
  wx.setStorageSync(TOKEN_KEY, token)
}

function getUser() {
  return wx.getStorageSync(USER_KEY) || null
}

function setUser(user) {
  wx.setStorageSync(USER_KEY, user)
}

function clearAuth() {
  wx.removeStorageSync(TOKEN_KEY)
  wx.removeStorageSync(USER_KEY)
}

let loginPromise = null

/**
 * 静默登录：wx.login -> 后端换 token | Silent login: wx.login -> exchange code for a token on the backend
 * 并发调用会复用同一个 Promise，避免多次 wx.login | Concurrent calls reuse the same Promise to avoid multiple wx.login calls
 */
function login() {
  if (loginPromise) return loginPromise

  const { getEnv } = require('../config/env')

  loginPromise = new Promise((resolve, reject) => {
    wx.login({
      success: ({ code }) => {
        if (!code) return reject({ errMsg: 'wx.login 未返回 code' })
        wx.request({
          url: `${getEnv().baseURL}/api/auth/login`,
          method: 'POST',
          data: { code },
          header: { 'content-type': 'application/json' },
          success: (res) => {
            if (res.statusCode !== 200 || !res.data || res.data.code !== 0) {
              return reject(res.data || { errMsg: '登录失败' })
            }
            const { token, user } = res.data.data
            setToken(token)
            setUser(user)
            resolve(user)
          },
          fail: reject
        })
      },
      fail: reject
    })
  }).finally(() => {
    loginPromise = null
  })

  return loginPromise
}

async function ensureLogin() {
  if (getToken()) return getUser()
  return login()
}

module.exports = {
  getToken,
  setToken,
  getUser,
  setUser,
  clearAuth,
  login,
  ensureLogin
}
