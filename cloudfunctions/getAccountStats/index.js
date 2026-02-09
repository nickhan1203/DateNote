// cloudfunctions/getAccountStats/index.js
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const db = cloud.database()
  const _ = db.command
  
  try {
    const userId = wxContext.OPENID
    
    // 统计不同状态的支票数量
    const counts = await Promise.all([
      // 待使用
      db.collection('checks').where({
        userId: userId,
        status: 'pending',
        expiryDate: _.gt(new Date())
      }).count(),
      
      // 已安排
      db.collection('checks').where({
        userId: userId,
        status: 'confirmed'
      }).count(),
      
      // 即将到期（7天内）
      db.collection('checks').where({
        userId: userId,
        status: 'pending',
        expiryDate: _.gt(new Date()).and(_.lt(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)))
      }).count(),
      
      // 新支票（今天创建的）
      db.collection('checks').where({
        userId: userId,
        createdAt: _.gt(new Date(Date.now() - 24 * 60 * 60 * 1000))
      }).count()
    ])
    
    return {
      success: true,
      data: {
        pending: counts[0].total,
        confirmed: counts[1].total,
        expiring: counts[2].total,
        newChecks: counts[3].total
      }
    }
    
  } catch (error) {
    console.error('获取统计数据失败:', error)
    return {
      success: false,
      message: error.message
    }
  }
}