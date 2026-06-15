/**
 * 卡片组数据模型
 * 功能：定义卡片组的数据结构和相关方法
 */

const mongoose = require('mongoose');

/**
 * 卡片组 Schema 定义
 */
const DeckSchema = new mongoose.Schema({
  // 卡片组名称
  name: {
    type: String,
    required: [true, '请输入卡片组名称'],
    trim: true,
    maxlength: [100, '卡片组名称不能超过100个字符'],
    minlength: [2, '卡片组名称至少2个字符']
  },

  // 卡片组描述
  description: {
    type: String,
    trim: true,
    maxlength: [500, '卡片组描述不能超过500个字符']
  },

  // 封面图片
  coverImage: {
    type: String,
    default: null
  },

  // 分类
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    default: null
  },

  // 标签
  tags: [{
    type: String,
    trim: true,
    maxlength: [20, '标签不能超过20个字符']
  }],

  // 是否公开
  isPublic: {
    type: Boolean,
    default: false
  },

  // 社区发布状态
  communityStatus: {
    type: String,
    enum: ['none', 'pending', 'approved', 'rejected'],
    default: 'none'
  },

  // 社区发布审核意见
  reviewComment: {
    type: String,
    trim: true,
    maxlength: [200, '审核意见不能超过200个字符']
  },

  // 审核时间
  reviewedAt: {
    type: Date
  },

  // 审核人
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },

  // 发布到社区时间
  publishedAt: {
    type: Date
  },

  // 下载次数
  downloadCount: {
    type: Number,
    default: 0
  },

  // 收藏次数
  favoriteCount: {
    type: Number,
    default: 0
  },

  // 平均评分
  averageRating: {
    type: Number,
    default: 0
  },

  // 评分次数
  ratingCount: {
    type: Number,
    default: 0
  },

  // 创建者
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // 是否删除
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

/**
 * 索引配置
 */
DeckSchema.index({ name: 'text', description: 'text' });
DeckSchema.index({ createdBy: 1 });
DeckSchema.index({ category: 1 });
DeckSchema.index({ isPublic: 1, communityStatus: 1 });
DeckSchema.index({ communityStatus: 1, createdAt: -1 });
DeckSchema.index({ downloadCount: -1 });

/**
 * 虚拟字段：关联的卡片数量
 */
DeckSchema.virtual('cardCount', {
  ref: 'Card',
  localField: '_id',
  foreignField: 'deck',
  count: true,
  match: { isDeleted: false }
});

/**
 * 虚拟字段：关联的卡片列表
 */
DeckSchema.virtual('cards', {
  ref: 'Card',
  localField: '_id',
  foreignField: 'deck',
  match: { isDeleted: false },
  options: { sort: { createdAt: -1 } }
});

/**
 * 方法：获取学习进度
 */
DeckSchema.methods.getProgress = async function (userId) {
  const Card = mongoose.model('Card');
  const ReviewRecord = mongoose.model('ReviewRecord');

  const totalCards = await Card.countDocuments({ deck: this._id, isDeleted: false });
  if (totalCards === 0) {
    return { total: 0, mastered: 0, learning: 0, new: 0, masteryRate: 0 };
  }

  const mastered = await ReviewRecord.countDocuments({
    user: userId,
    deck: this._id,
    masteryLevel: { $gte: 3 }
  });

  const learning = await ReviewRecord.countDocuments({
    user: userId,
    deck: this._id,
    masteryLevel: { $in: [1, 2] }
  });

  const newCards = totalCards - mastered - learning;
  const masteryRate = Math.round((mastered / totalCards) * 100);

  return {
    total: totalCards,
    mastered,
    learning,
    new: newCards,
    masteryRate
  };
};

module.exports = mongoose.model('Deck', DeckSchema);
