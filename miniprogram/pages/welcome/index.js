// pages/login/login.js
const auth = require('../../utils/auth.js')
const app = getApp()

Page({
  data: {
    isLoading: false,    // 登录中状态
    agreed: false       // 是否同意协议
  },

  onLoad() {
    // 页面加载时检查登录状态
    this.checkLoginStatus()
  },

  // 检查登录状态
  async checkLoginStatus() {
    try {
      const { isLoggedIn } = await auth.checkLogin()
      
      if (isLoggedIn) {
        // 已登录，直接跳转到首页
        wx.switchTab({
          url: '/pages/index/index'
        })
      }
    } catch (error) {
      console.log('登录状态检查:', error)
      wx.redirectTo({
        url:'/pages/welcome/index'
      })
    }
  },

  // 同意协议变更
  onAgreeChange() {
    this.setData({
      agreed: !this.data.agreed
    })
  },

  // 显示用户协议
  showAgreement() {
    wx.showModal({
      title: '用户协议',
      content: '心动支票是专为情侣设计的承诺管理工具。我们承诺保护您的隐私，所有数据仅用于本小程序的功能实现。',
      showCancel: false,
      confirmText: '知道了'
    })
  },

   // 获取用户信息（按钮点击触发）
   async onGetUserInfo(e) {
    // 检查是否同意协议
    if (!this.data.agreed) {
      wx.showToast({
        title: '请先同意用户协议',
        icon: 'none'
      })
      return
    }

    const { userInfo } = e.detail
    
    if (!userInfo) {
      wx.showToast({
        title: '需要您授权才能使用',
        icon: 'none'
      })
      return
    }

    // 开始登录
    this.setData({ isLoading: true })

    try {
      // 1. 执行微信登录，传入用户信息
      const loginData = await auth.wechatLogin(userInfo)
      
      // 2. 登录成功处理
      await this.handleLoginSuccess(loginData)
      
    } catch (error) {
      console.error('登录失败:', error)
      
      // 显示错误提示
      wx.showModal({
        title: '登录失败',
        content: error.message || '请稍后重试',
        showCancel: false,
        confirmText: '知道了'
      })
      
      this.setData({ isLoading: false })
    }
  },

  // 处理登录成功
  async handleLoginSuccess() {
    // 显示成功提示
    wx.showToast({
      title: '登录成功',
      icon: 'success',
      duration: 1500
    })
    // 延迟跳转，让用户看到提示
    setTimeout(() => {
        wx.switchTab({
          url: '/pages/index/index'
        })
    }, 500)
  }
})