/**
 * 社区评分数据模型
 * 功能：记录用户对社区卡片组的评分和评价
 */

const mongoose = require('mongoose');

/**
 * 社区评分 Schema 定义
 */
const CommunityRatingSchema = new mongoose.Schema({
  // 卡片组
  deck: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Deck',
    required: true,
    index: true
  },

  // 评分用户
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },

  // 评分 (1-5星)
  rating: {
    type: Number,
    required: [true, '请选择评分'],
    min: [1, '评分不能低于1星'],
    max: [5, '评分不能高于5星']
  },

  // 评价内容
  comment: {
    type: String,
    trim: true,
    maxlength: [500, '评价不能超过500个字符']
  },

  // 是否有用
  isHelpful: {
    type: Boolean,
    default: false
  },

  // 有用的次数
  helpfulCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

/**
 * 索引配置
 */
CommunityRatingSchema.index({ deck: 1, user: 1 }, { unique: true });
CommunityRatingSchema.index({ deck: 1, rating: -1 });
CommunityRatingSchema.index({ createdAt: -1 });

/**
 * 保存后更新卡片组的评分统计
 */
CommunityRatingSchema.post('save', async function () {
  const Deck = mongoose.model('Deck');

  const result = await this.constructor.aggregate([
    { $match: { deck: this.deck } },
    {
      $group: {
        _id: null,
        averageRating: { $avg: '$rating' },
        ratingCount: { $sum: 1 }
      }
    }
  ]);

  if (result.length > 0) {
    await Deck.findByIdAndUpdate(this.deck, {
      averageRating: Math.round(result[0].averageRating * 10) / 10,
      ratingCount: result[0].ratingCount
    });
  }
});

module.exports = mongoose.model('CommunityRating', CommunityRatingSchema);
