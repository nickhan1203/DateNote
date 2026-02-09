// pages/index/index.js
const auth = require('../../utils/auth.js')
const app = getApp()

Page({
  data: {
    // 用户信息
    userInfo: null,
    displayName: '',
    // 账户统计数据
    stats: {
      pending: 0,
      confirmed: 0,
      expiring: 0
    },

    // 支票总数
    totalChecks: 0,

    // 是否有新支票
    hasNewChecks: false,
    newChecksCount: 0,

    // 推荐支票轮播数据
    featuredChecks: [],

    // 月度提醒
    showMonthlyReminder: false,

    // 新手引导
    isNewUser: false,
    usedNewbieChecks: 0,
    newbieProgress: 0,

    // 加载状态
    isLoading: true
  },

  onLoad() {
    // 检查登录状态
    this.checkLogin()
  },

  onShow() {
    // 每次显示页面时刷新数据
    this.loadPageData()
  },

  onPullDownRefresh() {
    // 下拉刷新
    this.loadPageData().then(() => {
      wx.stopPullDownRefresh()
    })
  },

  // 检查登录状态
  checkLogin() {
    const user = auth.getCurrentUser()
    if (!user) {
      wx.redirectTo({
        url: '/pages/login/login'
      })
      return
    }
    console.log({ user });
    const { userInfo } = user
    const displayName = userInfo ? userInfo.nickName : '亲爱的';
    
    this.setData({
      userInfo,
      displayName
    })

    // 更新全局数据
    app.globalData.userInfo = user.userInfo
    app.globalData.isAdmin = user.isAdmin
  },

  // 加载页面数据
  async loadPageData() {
    this.setData({ isLoading: true })

    try {
      // 并行加载数据
      await Promise.all([
        this.loadAccountStats(),
        // this.loadFeaturedChecks(),
        // this.checkMonthlyChecksStatus(),
        // this.checkNewbieStatus()
      ])

    } catch (error) {
      console.error('加载数据失败:', error)
      wx.showToast({
        title: '加载失败',
        icon: 'error'
      })
    } finally {
      this.setData({ isLoading: false })
    }
  },

  // 加载账户统计数据
  async loadAccountStats() {
    try {
      const result = await wx.cloud.callFunction({
        name: 'getAccountStats'
      })

      if (result.result.success) {
        const stats = result.result.data
        this.setData({
          stats: stats,
          totalChecks: (stats.pending || 0) + (stats.confirmed || 0) + (stats.expiring || 0),
          hasNewChecks: stats.newChecks > 0,
          newChecksCount: stats.newChecks || 0
        })
      }
    } catch (error) {
      console.error('加载统计数据失败:', error)
    }
  },

  // 加载推荐支票
  // async loadFeaturedChecks() {
  //   try {
  //     const result = await wx.cloud.callFunction({
  //       name: 'getFeaturedChecks',
  //       data: {
  //         limit: 5
  //       }
  //     })

  //     if (result.result.success) {
  //       // 处理支票数据，添加显示字段
  //       const featuredChecks = result.result.data.map(check => {
  //         // 计算剩余天数
  //         const remainingDays = this.calculateRemainingDays(check.expiryDate)

  //         return {
  //           id: check._id,
  //           title: check.title || '未命名支票',
  //           description: check.description || '这是一张充满心意的支票',
  //           category: check.category || '通用',
  //           remainingDays: remainingDays,
  //           popularity: Math.min(95, Math.floor(Math.random() * 30) + 70) // 模拟热度
  //         }
  //       })

  //       this.setData({ featuredChecks })
  //     }
  //   } catch (error) {
  //     console.error('加载推荐支票失败:', error)
  //   }
  // },

  // 计算剩余天数
  calculateRemainingDays(expiryDate) {
    if (!expiryDate) return 0

    const now = new Date()
    const expiry = new Date(expiryDate)
    const diffTime = expiry - now
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    return Math.max(0, diffDays)
  },

  // 检查月度支票状态
  // async checkMonthlyChecksStatus() {
  //   try {
  //     const result = await wx.cloud.callFunction({
  //       name: 'checkMonthlyChecks'
  //     })

  //     if (result.result.success) {
  //       this.setData({
  //         showMonthlyReminder: result.result.data.hasNewMonthlyChecks || false
  //       })
  //     }
  //   } catch (error) {
  //     console.error('检查月度支票失败:', error)
  //   }
  // },

  // 检查新手状态
  async checkNewbieStatus() {
    try {
      const result = await wx.cloud.callFunction({
        name: 'checkNewbieStatus'
      })

      if (result.result.success) {
        const data = result.result.data
        const progress = Math.min(100, (data.usedChecks / 5) * 100)

        this.setData({
          isNewUser: data.isNewUser,
          usedNewbieChecks: data.usedChecks || 0,
          newbieProgress: progress
        })
      }
    } catch (error) {
      console.error('检查新手状态失败:', error)
    }
  },

  // 跳转到支票簿
  goToCheckbook() {
    wx.switchTab({
      url: '/pages/checkbook/checkbook'
    })
  },

  // 跳转到申请页面
  goToApply() {
    // 如果有待使用的支票，跳转到支票簿筛选待使用
    if (this.data.stats.pending > 0) {
      wx.switchTab({
        url: '/pages/checkbook/checkbook'
      })
    }
  },

  // 查看新支票
  checkNewChecks() {
    wx.switchTab({
      url: '/pages/checkbook/checkbook'
    })
  },

  // 查看支票
  checkMonthlyChecks() {
    wx.switchTab({
      url: '/pages/checkbook/checkbook'
    })
  },

  // 查看新手礼包
  viewNewbieChecks() {
    wx.navigateTo({
      url: '/pages/newbie-guide/newbie-guide'
    })
  },

  // 查看支票详情
  viewCheckDetail(e) {
    const checkId = e.currentTarget.dataset.id
    if (checkId) {
      wx.navigateTo({
        url: `/pages/check-detail/check-detail?id=${checkId}`
      })
    }
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '心动支票 - 让每一份承诺都充满仪式感',
      path: '/pages/index/index',
      imageUrl: '/images/share-cover.png'
    }
  }
})