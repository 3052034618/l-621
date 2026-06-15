/**
 * 社区路由
 * 功能：定义社区相关的 API 路由
 */

const express = require('express');
const {
  getCommunityDecks,
  searchCommunityDecks,
  downloadCommunityDeck,
  rateCommunityDeck,
  getDeckRatings,
  toggleFavorite,
  getMyFavorites,
  getCommunityDeckDetail
} = require('../controllers/communityController');
const { protect } = require('../middleware/auth');

const router = express.Router();

/**
 * @route GET /api/community/decks
 * @description 获取社区卡片组列表（已审核通过）
 * @access 公开
 */
router.get('/decks', getCommunityDecks);

/**
 * @route GET /api/community/search
 * @description 搜索社区卡片组
 * @access 公开
 */
router.get('/search', searchCommunityDecks);

/**
 * @route GET /api/community/decks/:id
 * @description 获取社区卡片组详情
 * @access 公开
 */
router.get('/decks/:id', getCommunityDeckDetail);

/**
 * @route POST /api/community/decks/:id/download
 * @description 下载社区卡片组（复制到用户账户，增加下载数）
 * @access 私密
 */
router.post('/decks/:id/download', protect, downloadCommunityDeck);

/**
 * @route POST /api/community/decks/:id/rate
 * @description 评分和评价
 * @access 私密
 */
router.post('/decks/:id/rate', protect, rateCommunityDeck);

/**
 * @route GET /api/community/decks/:id/ratings
 * @description 获取卡片组的评分列表
 * @access 公开
 */
router.get('/decks/:id/ratings', getDeckRatings);

/**
 * @route POST /api/community/decks/:id/favorite
 * @description 收藏/取消收藏
 * @access 私密
 */
router.post('/decks/:id/favorite', protect, toggleFavorite);

/**
 * @route GET /api/community/favorites
 * @description 获取用户收藏列表
 * @access 私密
 */
router.get('/favorites', protect, getMyFavorites);

module.exports = router;
