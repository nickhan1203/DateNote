// 默认新手约定卡片模板数据（保持字段名一致）
const defaultTemplates = [
  {
    _id: "template_001",
    title: "专属按摩一小时",
    description: "专业级按摩放松体验",
    instructions: "需提前一天预约，每次使用时长1小时，建议在晚间使用效果更佳",
    category: "日常宠爱",
    defaultValidityDays: 180, // 默认有效期180天
    isDefault: true, // 默认模板标识
    order: 1,
    tags: ["放松", "健康", "宠爱"],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "template_002",
    title: "浪漫晚餐约会",
    description: "精心准备的二人晚餐时光",
    instructions: "需提前3天预约，使用当天不安排其他活动，全心投入二人世界",
    category: "浪漫惊喜",
    defaultValidityDays: 180,
    isDefault: true,
    order: 2,
    tags: ["约会", "浪漫", "美食"],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "template_003",
    title: "免生气特权券",
    description: "24小时免生气保护",
    instructions: "需在使用前出示，有效期24小时，每人每月限用1次",
    category: "特别特权",
    defaultValidityDays: 180,
    isDefault: true,
    order: 3,
    tags: ["特权", "包容", "和谐"],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "template_004",
    title: "电影之夜",
    description: "专属私人影院体验",
    instructions: "需提前预约，提供零食饮料，不可中途暂停",
    category: "温馨日常",
    defaultValidityDays: 180,
    isDefault: true,
    order: 4,
    tags: ["娱乐", "陪伴", "温馨"],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "template_005",
    title: "家务全包日",
    description: "全天家务劳动免单",
    instructions: "需提前1天预约，当天所有家务由我承担",
    category: "贴心服务",
    defaultValidityDays: 180,
    isDefault: true,
    order: 5,
    tags: ["家务", "体贴", "服务"],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
]

module.exports = defaultTemplates