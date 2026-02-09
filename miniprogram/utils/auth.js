// utils/auth.js - 登录工具
const auth = {
  // 检查登录状态
  checkLogin() {
    return new Promise((resolve) => {
      // 1. 检查本地是否有token
      const token = wx.getStorageSync('token')
      const userInfo = wx.getStorageSync('userInfo')
      
      if (!token || !userInfo) {
        resolve({ isLoggedIn: false })
        return
      }
      
      // 2. 检查session是否过期
      wx.checkSession({
        success: () => {
          // session_key 未过期
          resolve({ isLoggedIn: true, userInfo })
        },
        fail: () => {
          // session_key 已过期
          wx.removeStorageSync('token')
          wx.removeStorageSync('userInfo')
          resolve({ isLoggedIn: false })
        }
      })
    })
  },
  
  // 执行微信登录
  async wechatLogin(userInfo) {
    try {
      // 1. 获取登录凭证
      const { code } = await this.login()
      
      // 2. 调用云函数登录，传入用户信息
      const result = await wx.cloud.callFunction({
        name: 'userLogin',
        data: {
          code: code,
          userInfo: userInfo  // 使用传入的用户信息
        }
      })
      console.log('result',result);
      console.log('userinfo',userInfo);
      
      // 3. 保存登录状态
      if (userInfo) {
        this.saveLoginData(result.result.data)
        return result.result.data
      } else {
        throw new Error(result.result?.message || '登录失败')
      }
      
    } catch (error) {
      console.error('微信登录失败:', error)
      throw error
    }
  },
  
  // 获取code
  login() {
    return new Promise((resolve, reject) => {
      wx.login({
        success: (res) => {
          if (res.code) {
            resolve({ code: res.code })
          } else {
            reject(new Error('获取code失败: ' + res.errMsg))
          }
        },
        fail: reject
      })
    })
  },
  
  // 获取用户信息（需要用户主动触发）
  getUserProfile() {
    return new Promise((resolve, reject) => {
      wx.getUserProfile({
        desc: '用于完善会员资料',
        success: (res) => {
          resolve(res.userInfo)
        },
        fail: (err) => {
          reject(err)
        }
      })
    })
  },
  
  // 保存登录数据
  saveLoginData(data) {
    // 保存到本地存储
    wx.setStorageSync('token', data.token || '')
    wx.setStorageSync('userInfo', data.userInfo)
    wx.setStorageSync('isAdmin', data.accountInfo?.isAdmin || false)
    
    // 更新全局数据
    const app = getApp()
    if (app && app.globalData) {
      app.globalData.userInfo = data.userInfo
      app.globalData.isAdmin = data.accountInfo?.isAdmin || false
      app.globalData.token = data.token || ''
    }
  },
  
  // 退出登录
  logout() {
    // 清除本地存储
    wx.removeStorageSync('token')
    wx.removeStorageSync('userInfo')
    wx.removeStorageSync('isAdmin')
    
    // 清除全局数据
    const app = getApp()
    if (app && app.globalData) {
      app.globalData.userInfo = null
      app.globalData.isAdmin = false
      app.globalData.token = null
    }
    
    console.log('已退出登录')
  },
  
  // 获取当前用户
  getCurrentUser() {
    const userInfo = wx.getStorageSync('userInfo')
    const isAdmin = wx.getStorageSync('isAdmin')
    
    if (userInfo) {
      return {
        userInfo,
        isAdmin: isAdmin || false
      }
    }
    return null
  }
}

module.exports = auth