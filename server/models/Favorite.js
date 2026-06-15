/**
 * 收藏数据模型
 * 功能：记录用户收藏的卡片组
 */

const mongoose = require('mongoose');

/**
 * 收藏 Schema 定义
 */
const FavoriteSchema = new mongoose.Schema({
  // 用户
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },

  // 卡片组
  deck: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Deck',
    required: true,
    index: true
  }
}, {
  timestamps: true
});

/**
 * 索引配置
 */
FavoriteSchema.index({ user: 1, deck: 1 }, { unique: true });

/**
 * 保存后更新卡片组收藏数
 */
FavoriteSchema.post('save', async function () {
  const Deck = mongoose.model('Deck');
  const count = await this.constructor.countDocuments({ deck: this.deck });
  await Deck.findByIdAndUpdate(this.deck, { favoriteCount: count });
});

/**
 * 删除后更新卡片组收藏数
 */
FavoriteSchema.post('remove', async function () {
  const Deck = mongoose.model('Deck');
  const count = await this.constructor.countDocuments({ deck: this.deck });
  await Deck.findByIdAndUpdate(this.deck, { favoriteCount: count });
});

module.exports = mongoose.model('Favorite', FavoriteSchema);
