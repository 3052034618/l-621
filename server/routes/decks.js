/**
 * 卡片组路由
 * 功能：定义卡片组管理相关的 API 路由
 */

const express = require('express');
const {
  getMyDecks,
  getDeck,
  createDeck,
  updateDeck,
  deleteDeck,
  publishToCommunity,
  getStudyProgress
} = require('../controllers/deckController');
const { protect } = require('../middleware/auth');

const router = express.Router();

/**
 * @route GET /api/decks/mine
 * @description 获取我的卡片组列表
 * @access 私密
 */
router.get('/mine', protect, getMyDecks);

/**
 * @route GET /api/decks/:id
 * @description 获取卡片组详情（包含卡片）
 * @access 私密
 */
router.get('/:id', protect, getDeck);

/**
 * @route POST /api/decks
 * @description 创建卡片组
 * @access 私密
 */
router.post('/', protect, createDeck);

/**
 * @route PUT /api/decks/:id
 * @description 更新卡片组
 * @access 私密
 */
router.put('/:id', protect, updateDeck);

/**
 * @route DELETE /api/decks/:id
 * @description 删除卡片组（软删除）
 * @access 私密
 */
router.delete('/:id', protect, deleteDeck);

/**
 * @route POST /api/decks/:id/publish
 * @description 发布到社区（状态设为pending）
 * @access 私密
 */
router.post('/:id/publish', protect, publishToCommunity);

/**
 * @route GET /api/decks/:id/progress
 * @description 获取学习进度
 * @access 私密
 */
router.get('/:id/progress', protect, getStudyProgress);

module.exports = router;
