/**
 * 用户数据模型
 * 功能：定义用户集合的数据结构和相关方法
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const validator = require('validator');
const config = require('../config/config');

/**
 * 用户 Schema 定义
 */
const UserSchema = new mongoose.Schema({
  // 用户名
  username: {
    type: String,
    required: [true, '请输入用户名'],
    unique: true,
    trim: true,
    maxlength: [50, '用户名不能超过50个字符'],
    minlength: [3, '用户名至少3个字符']
  },

  // 邮箱
  email: {
    type: String,
    required: [true, '请输入邮箱地址'],
    unique: true,
    trim: true,
    lowercase: true,
    validate: [
      {
        validator: (value) => validator.isEmail(value),
        message: '请输入有效的邮箱地址'
      }
    ]
  },

  // 密码
  password: {
    type: String,
    required: [true, '请输入密码'],
    minlength: [6, '密码至少6个字符'],
    select: false // 查询时默认不返回密码字段
  },

  // 头像
  avatar: {
    type: String,
    default: null
  },

  // 角色
  role: {
    type: String,
    enum: ['user', 'admin', 'superadmin'],
    default: 'user'
  },

  // 账户状态
  isActive: {
    type: Boolean,
    default: true
  },

  // 邮箱验证状态
  isVerified: {
    type: Boolean,
    default: false
  },

  // 最后登录时间
  lastLogin: {
    type: Date
  },

  // 密码重置令牌
  resetPasswordToken: {
    type: String
  },

  // 密码重置过期时间
  resetPasswordExpire: {
    type: Date
  },

  // 邮箱验证令牌
  verificationToken: {
    type: String
  },

  // 邮箱验证过期时间
  verificationExpire: {
    type: Date
  },

  // 创建时间
  createdAt: {
    type: Date,
    default: Date.now
  },

  // 更新时间
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true, // 自动管理 createdAt 和 updatedAt
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

/**
 * 索引配置
 */
UserSchema.index({ email: 1 });
UserSchema.index({ username: 1 });
UserSchema.index({ role: 1 });

/**
 * 保存前加密密码
 */
UserSchema.pre('save', async function (next) {
  // 只有密码被修改时才重新加密
  if (!this.isModified('password')) {
    next();
    return;
  }

  try {
    // 生成盐值并加密密码
    const salt = await bcrypt.genSalt(config.security.bcryptSaltRounds);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

/**
 * 方法：验证密码
 * @param {string} enteredPassword - 用户输入的密码
 * @returns {boolean} 密码是否匹配
 */
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

/**
 * 方法：生成 JWT 令牌
 * @returns {string} JWT 令牌
 */
UserSchema.methods.getSignedJwtToken = function () {
  return jwt.sign(
    { id: this._id, role: this.role },
    config.jwt.secret,
    { expiresIn: config.jwt.expire }
  );
};

/**
 * 方法：获取用户公开信息（过滤敏感字段）
 * @returns {Object} 用户公开信息
 */
UserSchema.methods.toPublicJSON = function () {
  const userObj = this.toObject();
  delete userObj.password;
  delete userObj.resetPasswordToken;
  delete userObj.resetPasswordExpire;
  delete userObj.verificationToken;
  delete userObj.verificationExpire;
  return userObj;
};

/**
 * 方法：生成并设置密码重置令牌
 * @returns {string} 重置令牌
 */
UserSchema.methods.getResetPasswordToken = function () {
  const crypto = require('crypto');

  // 生成随机令牌
  const resetToken = crypto.randomBytes(20).toString('hex');

  // 加密后存储到数据库
  this.resetPasswordToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  // 设置过期时间（10分钟后）
  this.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

  return resetToken;
};

/**
 * 方法：生成并设置邮箱验证令牌
 * @returns {string} 验证令牌
 */
UserSchema.methods.getVerificationToken = function () {
  const crypto = require('crypto');

  const verificationToken = crypto.randomBytes(20).toString('hex');

  this.verificationToken = crypto
    .createHash('sha256')
    .update(verificationToken)
    .digest('hex');

  this.verificationExpire = Date.now() + 24 * 60 * 60 * 1000; // 24小时后过期

  return verificationToken;
};

module.exports = mongoose.model('User', UserSchema);
