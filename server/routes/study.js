/**
 * 学习路由
 * 功能：定义学习功能相关的 API 路由
 */

const express = require('express');
const {
  getReviewCards,
  createSession,
  submitReview,
  endSession,
  getActiveSession,
  getStudyStats
} = require('../controllers/studyController');
const { protect } = require('../middleware/auth');

const router = express.Router();

/**
 * @route GET /api/study/review-cards
 * @description 获取今日待复习卡片列表
 * @access 私密
 */
router.get('/review-cards', protect, getReviewCards);

/**
 * @route GET /api/study/session/active
 * @description 获取当前活跃的学习会话
 * @access 私密
 */
router.get('/session/active', protect, getActiveSession);

/**
 * @route POST /api/study/session
 * @description 创建学习会话
 * @access 私密
 */
router.post('/session', protect, createSession);

/**
 * @route PUT /api/study/session/:id/end
 * @description 结束学习会话
 * @access 私密
 */
router.put('/session/:id/end', protect, endSession);

/**
 * @route POST /api/study/review
 * @description 提交复习结果
 * @access 私密
 */
router.post('/review', protect, submitReview);

/**
 * @route GET /api/study/stats
 * @description 获取学习统计数据
 * @access 私密
 */
router.get('/stats', protect, getStudyStats);

module.exports = router;
