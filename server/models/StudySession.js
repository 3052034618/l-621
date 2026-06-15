/**
 * 学习会话数据模型
 * 功能：记录用户的学习会话，用于统计学习时长
 */

const mongoose = require('mongoose');

/**
 * 学习会话 Schema 定义
 */
const StudySessionSchema = new mongoose.Schema({
  // 用户
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },

  // 学习的卡片组
  deck: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Deck'
  },

  // 会话类型
  sessionType: {
    type: String,
    enum: ['review', 'new_cards', 'mixed', 'custom'],
    default: 'mixed'
  },

  // 开始时间
  startTime: {
    type: Date,
    required: true,
    default: Date.now
  },

  // 结束时间
  endTime: {
    type: Date
  },

  // 学习时长（秒）
  duration: {
    type: Number,
    default: 0
  },

  // 复习的卡片数量
  cardsReviewed: {
    type: Number,
    default: 0
  },

  // 正确数量
  correctCount: {
    type: Number,
    default: 0
  },

  // 错误数量
  wrongCount: {
    type: Number,
    default: 0
  },

  // 标记为遗忘的数量
  forgottenCount: {
    type: Number,
    default: 0
  },

  // 标记为模糊的数量
  fuzzyCount: {
    type: Number,
    default: 0
  },

  // 标记为掌握的数量
  masteredCount: {
    type: Number,
    default: 0
  },

  // 会话状态
  status: {
    type: String,
    enum: ['active', 'completed', 'interrupted'],
    default: 'active'
  },

  // 会话备注
  notes: {
    type: String,
    trim: true,
    maxlength: [200, '备注不能超过200个字符']
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

/**
 * 索引配置
 */
StudySessionSchema.index({ user: 1, startTime: -1 });
StudySessionSchema.index({ user: 1, deck: 1 });
StudySessionSchema.index({ status: 1 });

/**
 * 方法：结束学习会话
 */
StudySessionSchema.methods.endSession = function () {
  const now = new Date();
  this.endTime = now;
  this.status = 'completed';
  this.duration = Math.round((now - this.startTime) / 1000);
  return this;
};

/**
 * 静态方法：获取用户今日学习时长
 */
StudySessionSchema.statics.getTodayStudyTime = async function (userId) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const result = await this.aggregate([
    {
      $match: {
        user: mongoose.Types.ObjectId(userId),
        startTime: { $gte: today },
        status: 'completed'
      }
    },
    {
      $group: {
        _id: null,
        totalDuration: { $sum: '$duration' }
      }
    }
  ]);

  return result.length > 0 ? result[0].totalDuration : 0;
};

/**
 * 静态方法：获取用户统计数据
 */
StudySessionSchema.statics.getUserStats = async function (userId, startDate, endDate) {
  const match = {
    user: mongoose.Types.ObjectId(userId),
    status: 'completed'
  };

  if (startDate) {
    match.startTime = { ...match.startTime, $gte: new Date(startDate) };
  }
  if (endDate) {
    match.startTime = { ...match.startTime, $lte: new Date(endDate) };
  }

  const result = await this.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        totalDuration: { $sum: '$duration' },
        totalSessions: { $sum: 1 },
        totalCards: { $sum: '$cardsReviewed' },
        totalCorrect: { $sum: '$correctCount' },
        totalWrong: { $sum: '$wrongCount' }
      }
    }
  ]);

  if (result.length === 0) {
    return {
      totalDuration: 0,
      totalSessions: 0,
      totalCards: 0,
      totalCorrect: 0,
      totalWrong: 0,
      accuracy: 0
    };
  }

  const stats = result[0];
  return {
    totalDuration: stats.totalDuration,
    totalSessions: stats.totalSessions,
    totalCards: stats.totalCards,
    totalCorrect: stats.totalCorrect,
    totalWrong: stats.totalWrong,
    accuracy: stats.totalCards > 0 ? Math.round((stats.totalCorrect / stats.totalCards) * 100) : 0
  };
};

module.exports = mongoose.model('StudySession', StudySessionSchema);
