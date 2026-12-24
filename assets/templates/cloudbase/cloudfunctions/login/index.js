const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event, context) => {
  // openid 由微信注入，客户端无法伪造 | openid is injected by WeChat and cannot be forged by the client
  const { OPENID, APPID, UNIONID } = cloud.getWXContext()

  const db = cloud.database()
  const users = db.collection('users')

  const { data } = await users.where({ openid: OPENID }).limit(1).get()

  let user
  if (!data.length) {
    const addRes = await users.add({
      data: {
        openid: OPENID,
        unionid: UNIONID || '',
        nickname: '',
        avatar: '',
        createdAt: new Date(),
        lastLoginAt: new Date()
      }
    })
    user = { _id: addRes._id, openid: OPENID, nickname: '', avatar: '' }
  } else {
    user = data[0]
    await users.doc(user._id).update({ data: { lastLoginAt: new Date() } })
  }

  return {
    openid: OPENID,
    appid: APPID,
    unionid: UNIONID || '',
    user
  }
}
