/**
 * 令牌数据模型
 * 功能：存储已撤销的 JWT 令牌，用于实现登出功能
 */

const mongoose = require('mongoose');

/**
 * 令牌 Schema 定义
 */
const TokenSchema = new mongoose.Schema({
  // JWT 令牌（加密存储）
  token: {
    type: String,
    required: true,
    unique: true,
    index: true
  },

  // 关联的用户 ID
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },

  // 令牌类型
  type: {
    type: String,
    enum: ['access', 'refresh'],
    default: 'access'
  },

  // 过期时间
  expiresAt: {
    type: Date,
    required: true,
    index: true
  },

  // 创建时间
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 0 // TTL 索引，过期后自动删除
  }
});

/**
 * 索引配置
 */
TokenSchema.index({ userId: 1, createdAt: -1 });
TokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

/**
 * 静态方法：添加已撤销的令牌
 * @param {string} token - JWT 令牌
 * @param {ObjectId} userId - 用户 ID
 * @param {Date} expiresAt - 过期时间
 * @param {string} type - 令牌类型
 * @returns {Promise<Object>} 创建的令牌文档
 */
TokenSchema.statics.revokeToken = async function (token, userId, expiresAt, type = 'access') {
  const crypto = require('crypto');

  // 加密存储令牌
  const hashedToken = crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');

  return await this.create({
    token: hashedToken,
    userId,
    type,
    expiresAt
  });
};

/**
 * 静态方法：检查令牌是否已被撤销
 * @param {string} token - JWT 令牌
 * @returns {Promise<boolean>} 是否已撤销
 */
TokenSchema.statics.isTokenRevoked = async function (token) {
  const crypto = require('crypto');

  const hashedToken = crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');

  const revokedToken = await this.findOne({ token: hashedToken });
  return !!revokedToken;
};

/**
 * 静态方法：删除用户的所有已撤销令牌
 * @param {ObjectId} userId - 用户 ID
 * @returns {Promise<number>} 删除的数量
 */
TokenSchema.statics.revokeAllTokensForUser = async function (userId) {
  const result = await this.deleteMany({ userId });
  return result.deletedCount;
};

/**
 * 静态方法：清理过期令牌
 * @returns {Promise<number>} 清理的数量
 */
TokenSchema.statics.cleanExpiredTokens = async function () {
  const result = await this.deleteMany({ expiresAt: { $lt: Date.now() } });
  return result.deletedCount;
};

module.exports = mongoose.model('Token', TokenSchema);
