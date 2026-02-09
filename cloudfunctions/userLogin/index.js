// cloudfunctions/userLogin/index.js
const checkTemplates = require('./check_templates')
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const db = cloud.database()
  
  console.log('登录请求:', {
    openid: wxContext.OPENID,
    userInfo: event.userInfo
  })
  
  try {
    // 1. 查询用户是否已存在
    const users = await db.collection('users')
      .where({
        _openid: wxContext.OPENID
      })
      .get()
    
    let userData
    let isNewUser = false
    
    if (users.data.length > 0) {
      // 2. 老用户：更新信息
      userData = users.data[0]
      
      await db.collection('users').doc(userData._id).update({
        data: {
          userInfo: event.userInfo,
          'accountInfo.lastLogin': new Date(),
          updatedAt: new Date()
        }
      })
      
    } else {
      // 3. 新用户：创建记录
      isNewUser = true
      
      userData = {
        _openid: wxContext.OPENID,
        userInfo: event.userInfo,
        accountInfo: {
          isAdmin: false,
          vipLevel: 1,
          totalChecks: 5,      // 新手送5张支票
          usedChecks: 0,
          registerDate: new Date(),
          lastLogin: new Date()
        },
        settings: {
          notification: true,
          theme: 'auto'
        },
        createdAt: new Date(),
        updatedAt: new Date()
      }
      
      const addResult = await db.collection('users').add({
        data: userData
      })
      
      userData._id = addResult._id
      
      // 4. 为新用户创建初始支票
      await createInitialChecks(wxContext.OPENID, db)
    }
    
    // 5. 生成返回数据
    const response = {
      _id: userData._id,
      _openid: userData._openid,
      userInfo: userData.userInfo,
      accountInfo: {
        isAdmin: userData.accountInfo.isAdmin,
        vipLevel: userData.accountInfo.vipLevel,
        totalChecks: userData.accountInfo.totalChecks,
        usedChecks: userData.accountInfo.usedChecks,
        registerDate: userData.accountInfo.registerDate
      },
      isNewUser: isNewUser,
      token: generateToken(wxContext.OPENID)
    }
    
    console.log('登录成功:', response)
    
    return {
      success: true,
      data: response
    }
    
  } catch (error) {
    console.error('登录失败:', error)
    return {
      success: false,
      message: error.message
    }
  }
}

// 为新用户创建初始支票
async function createInitialChecks(userId, db) {
  // 获取默认支票模板

  
  const newbieChecks = checkTemplates.map((template, index) => ({
    userId: userId,
    templateId: template._id,
    title: template.title,
    number: `HC${Date.now()}${index}`,
    description: template.description,
    instructions: template.instructions,
    issuedDate: new Date(),
    expiryDate: new Date(Date.now() + template.defaultValidityDays * 24 * 60 * 60 * 1000),
    status: 'pending',
    category: template.category,
    isNewbieGift: true,
    isSeasonal: false,
    createdAt: new Date(),
    updatedAt: new Date()
  }))
  
  // 批量创建支票
  for (const check of newbieChecks) {
    await db.collection('checks').add({
      data: check
    })
  }
  
  console.log('已为新用户创建初始支票:', newbieChecks.length)
}

// 生成简单token
function generateToken(openid) {
  const timestamp = Date.now()
  const randomStr = Math.random().toString(36).substr(2, 9)
  return Buffer.from(`${openid}|${timestamp}|${randomStr}`).toString('base64')
}