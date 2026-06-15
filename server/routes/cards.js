/**
 * 卡片路由
 * 功能：定义卡片管理相关的 API 路由
 */

const express = require('express');
const {
  getCardsByDeck,
  getCardById,
  createCard,
  batchCreateCards,
  updateCard,
  deleteCard
} = require('../controllers/cardController');
const { protect } = require('../middleware/auth');

const router = express.Router();

/**
 * @route GET /api/cards/deck/:deckId
 * @description 获取卡片组的卡片列表
 * @access 私密
 */
router.get('/deck/:deckId', protect, getCardsByDeck);

/**
 * @route GET /api/cards/:id
 * @description 获取卡片详情
 * @access 私密
 */
router.get('/:id', protect, getCardById);

/**
 * @route POST /api/cards
 * @description 创建卡片
 * @access 私密
 */
router.post('/', protect, createCard);

/**
 * @route POST /api/cards/batch
 * @description 批量创建卡片
 * @access 私密
 */
router.post('/batch', protect, batchCreateCards);

/**
 * @route PUT /api/cards/:id
 * @description 更新卡片
 * @access 私密
 */
router.put('/:id', protect, updateCard);

/**
 * @route DELETE /api/cards/:id
 * @description 删除卡片（软删除）
 * @access 私密
 */
router.delete('/:id', protect, deleteCard);

module.exports = router;
