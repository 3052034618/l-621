/**
 * 卡片分类数据模型
 * 功能：定义卡片分类的数据结构
 */

const mongoose = require('mongoose');

/**
 * 分类 Schema 定义
 */
const CategorySchema = new mongoose.Schema({
  // 分类名称
  name: {
    type: String,
    required: [true, '请输入分类名称'],
    unique: true,
    trim: true,
    maxlength: [50, '分类名称不能超过50个字符'],
    minlength: [2, '分类名称至少2个字符']
  },

  // 分类描述
  description: {
    type: String,
    trim: true,
    maxlength: [200, '分类描述不能超过200个字符']
  },

  // 分类图标
  icon: {
    type: String,
    default: null
  },

  // 分类颜色
  color: {
    type: String,
    default: '#1890ff'
  },

  // 排序
  sortOrder: {
    type: Number,
    default: 0
  },

  // 状态
  isActive: {
    type: Boolean,
    default: true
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
CategorySchema.index({ name: 1 });
CategorySchema.index({ sortOrder: 1 });
CategorySchema.index({ isActive: 1 });

/**
 * 虚拟字段：关联的卡片组数量
 */
CategorySchema.virtual('deckCount', {
  ref: 'Deck',
  localField: '_id',
  foreignField: 'category',
  count: true
});

module.exports = mongoose.model('Category', CategorySchema);
