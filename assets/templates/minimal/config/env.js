// 多环境配置：开发版 / 体验版 / 正式版自动切换 | Multi-environment config: automatically switches between development / trial / release
const ENV = {
  develop: {
    envName: 'development',
    baseURL: 'https://dev-api.example.com'
  },
  trial: {
    envName: 'trial',
    baseURL: 'https://test-api.example.com'
  },
  release: {
    envName: 'production',
    baseURL: 'https://api.example.com'
  }
}

function getEnv() {
  let envVersion = 'develop'
  try {
    const info = wx.getAccountInfoSync()
    envVersion = (info && info.miniProgram && info.miniProgram.envVersion) || 'develop'
  } catch (e) {
    // 低版本基础库不支持，按开发环境处理 | Older base libraries do not support this; treat as development environment
  }
  return ENV[envVersion] || ENV.develop
}

module.exports = { getEnv }
