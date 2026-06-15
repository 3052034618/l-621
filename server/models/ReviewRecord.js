/**
 * 复习记录数据模型
 * 功能：定义用户复习卡片的记录，用于间隔重复算法
 */

const mongoose = require('mongoose');

/**
 * 复习记录 Schema 定义
 */
const ReviewRecordSchema = new mongoose.Schema({
  // 用户
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },

  // 卡片
  card: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Card',
    required: true,
    index: true
  },

  // 卡片组
  deck: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Deck',
    required: true,
    index: true
  },

  // 掌握等级 (0-未学习, 1-遗忘, 2-模糊, 3-掌握)
  masteryLevel: {
    type: Number,
    enum: [0, 1, 2, 3],
    default: 0
  },

  // 复习次数
  reviewCount: {
    type: Number,
    default: 0
  },

  // 正确次数
  correctCount: {
    type: Number,
    default: 0
  },

  // 错误次数
  wrongCount: {
    type: Number,
    default: 0
  },

  // 上次复习结果 (forgotten-遗忘, fuzzy-模糊, mastered-掌握)
  lastReviewResult: {
    type: String,
    enum: ['forgotten', 'fuzzy', 'mastered', null],
    default: null
  },

  // 上次复习时间
  lastReviewedAt: {
    type: Date,
    default: null
  },

  // 下次复习时间（间隔重复算法计算）
  nextReviewAt: {
    type: Date,
    default: null
  },

  // 间隔时间（天）
  intervalDays: {
    type: Number,
    default: 0
  },

  // 难度系数（SM-2算法）
  easeFactor: {
    type: Number,
    default: 2.5
  },

  // 连续正确次数
  consecutiveCorrect: {
    type: Number,
    default: 0
  },

  // 平均响应时间（毫秒）
  averageResponseTime: {
    type: Number,
    default: 0
  },

  // 复习历史记录
  reviewHistory: [{
    reviewedAt: {
      type: Date,
      default: Date.now
    },
    result: {
      type: String,
      enum: ['forgotten', 'fuzzy', 'mastered']
    },
    responseTime: {
      type: Number
    }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

/**
 * 索引配置
 */
ReviewRecordSchema.index({ user: 1, deck: 1 });
ReviewRecordSchema.index({ user: 1, nextReviewAt: 1 });
ReviewRecordSchema.index({ user: 1, masteryLevel: 1 });
ReviewRecordSchema.index({ user: 1, card: 1 }, { unique: true });

/**
 * 虚拟字段：是否需要复习
 */
ReviewRecordSchema.virtual('needsReview').get(function () {
  if (!this.nextReviewAt) return true;
  return new Date() >= this.nextReviewAt;
});

/**
 * 方法：应用SM-2间隔重复算法更新复习计划
 * @param {string} result - 复习结果 ('forgotten' | 'fuzzy' | 'mastered')
 * @param {number} responseTime - 响应时间（毫秒）
 */
ReviewRecordSchema.methods.updateReview = function (result, responseTime = 0) {
  const now = new Date();
  let quality;

  // 根据复习结果确定质量分数
  switch (result) {
    case 'forgotten':
      quality = 1;
      this.masteryLevel = 1;
      this.wrongCount++;
      this.consecutiveCorrect = 0;
      break;
    case 'fuzzy':
      quality = 3;
      this.masteryLevel = 2;
      this.consecutiveCorrect = 0;
      break;
    case 'mastered':
      quality = 5;
      this.masteryLevel = 3;
      this.correctCount++;
      this.consecutiveCorrect++;
      break;
    default:
      quality = 3;
  }

  this.lastReviewResult = result;
  this.lastReviewedAt = now;
  this.reviewCount++;

  // 添加复习历史
  this.reviewHistory.push({
    reviewedAt: now,
    result,
    responseTime
  });

  // 保持历史记录最多50条
  if (this.reviewHistory.length > 50) {
    this.reviewHistory = this.reviewHistory.slice(-50);
  }

  // 更新平均响应时间
  if (responseTime > 0) {
    const totalTime = this.averageResponseTime * (this.reviewCount - 1) + responseTime;
    this.averageResponseTime = Math.round(totalTime / this.reviewCount);
  }

  // SM-2算法
  if (quality < 3) {
    // 忘记了，重置间隔
    this.intervalDays = 1;
    this.consecutiveCorrect = 0;
  } else {
    // 更新难度系数
    this.easeFactor = Math.max(
      1.3,
      this.easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
    );

    // 计算下次间隔
    if (this.consecutiveCorrect === 1) {
      this.intervalDays = 1;
    } else if (this.consecutiveCorrect === 2) {
      this.intervalDays = 6;
    } else {
      this.intervalDays = Math.round(this.intervalDays * this.easeFactor);
    }
  }

  // 计算下次复习时间
  this.nextReviewAt = new Date(now.getTime() + this.intervalDays * 24 * 60 * 60 * 1000);

  return this;
};

module.exports = mongoose.model('ReviewRecord', ReviewRecordSchema);
