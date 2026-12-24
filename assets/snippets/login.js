/**
 * 登录与 token 管理 | Login and token management
 * 放置位置：utils/auth.js | Where to place: utils/auth.js
 * 依赖：config/env.js | Depends on: config/env.js
 *
 * 关键点： | Key points:
 *  1. loginPromise 单例，避免并发多次 wx.login（code 一次性，并发必失败） | 1. loginPromise singleton avoids concurrent wx.login calls (code is one-time; concurrent calls always fail)
 *  2. token 存 storage，请求头统一用 Authorization: Bearer <token> | 2. token is stored in storage; request header always uses Authorization: Bearer <token>
 *  3. 不在这里存 session_key（永远不下发到前端） | 3. Do not store session_key here (never sent to the frontend)
 */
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

/**
 * 确保已登录：有 token 直接返回，否则走静默登录 | Ensure logged in: return directly if a token exists, otherwise use silent login
 */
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
