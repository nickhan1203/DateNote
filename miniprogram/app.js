// app.js - 小程序入口
App({
  onLaunch() {
    console.log('小程序启动')
    
    // 1. 初始化云开发（单环境）
    this.initCloud()
    
    // 2. 获取系统信息（用于适配）
    this.getSystemInfo()
  },
  
  // 初始化云开发环境
  initCloud() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
      return
    }
    
    // 使用当前云开发环境（上传到哪个就用哪个）
    wx.cloud.init({
      env: wx.cloud.DYNAMIC_CURRENT_ENV, // 自动使用当前环境
      traceUser: true // 记录用户访问
    })
    
    console.log('云开发初始化完成')
  },
  
  // 获取系统信息（未弃用）
  getSystemInfo() {
    try {
      const systemInfo = wx.getSystemInfoSync()
      this.globalData.systemInfo = systemInfo
      console.log('设备信息:', systemInfo)
    } catch (error) {
      console.warn('获取系统信息失败:', error)
    }
  },
  
  // 全局数据
  globalData: {
    userInfo: null,      // 用户信息
    isAdmin: false,      // 是否是管理员
    systemInfo: null,    // 系统信息
    token: null          // 登录令牌
  }
})