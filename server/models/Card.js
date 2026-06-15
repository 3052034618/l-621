/**
 * 卡片数据模型
 * 功能：定义卡片的数据结构（支持文本、图片、音频）
 */

const mongoose = require('mongoose');

/**
 * 卡片内容 Schema
 */
const ContentSchema = new mongoose.Schema({
  // 文本内容
  text: {
    type: String,
    trim: true,
    maxlength: [2000, '文本内容不能超过2000个字符']
  },

  // 图片URL
  image: {
    type: String,
    default: null
  },

  // 音频URL
  audio: {
    type: String,
    default: null
  },

  // 音频时长（秒）
  audioDuration: {
    type: Number,
    default: 0
  }
}, {
  _id: false
});

/**
 * 卡片 Schema 定义
 */
const CardSchema = new mongoose.Schema({
  // 所属卡片组
  deck: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Deck',
    required: true
  },

  // 正面内容
  front: {
    type: ContentSchema,
    required: [true, '请输入卡片正面内容']
  },

  // 背面内容
  back: {
    type: ContentSchema,
    required: [true, '请输入卡片背面内容']
  },

  // 提示信息
  hint: {
    type: String,
    trim: true,
    maxlength: [500, '提示信息不能超过500个字符']
  },

  // 排序
  sortOrder: {
    type: Number,
    default: 0
  },

  // 难度等级
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },

  // 是否删除
  isDeleted: {
    type: Boolean,
    default: false
  },

  // 创建者
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

/**
 * 索引配置
 */
CardSchema.index({ deck: 1 });
CardSchema.index({ createdBy: 1 });
CardSchema.index({ sortOrder: 1 });
CardSchema.index({ difficulty: 1 });

/**
 * 虚拟字段：用户的复习记录
 */
CardSchema.virtual('reviewRecord', {
  ref: 'ReviewRecord',
  localField: '_id',
  foreignField: 'card',
  justOne: true
});

/**
 * 验证：正面或背面至少有一个有内容
 */
CardSchema.pre('validate', function (next) {
  const hasFrontContent = this.front.text || this.front.image || this.front.audio;
  const hasBackContent = this.back.text || this.back.image || this.back.audio;

  if (!hasFrontContent) {
    this.invalidate('front', '卡片正面不能为空');
  }
  if (!hasBackContent) {
    this.invalidate('back', '卡片背面不能为空');
  }

  next();
});

module.exports = mongoose.model('Card', CardSchema);
