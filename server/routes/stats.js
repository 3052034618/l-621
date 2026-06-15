/**
 * 统计路由
 * 功能：定义统计报告相关的 API 路由
 */

const express = require('express');
const {
  getOverviewStats,
  getMasteryTrend,
  getStudyReport,
  generatePDFReport,
  exportLearningData,
  getReviewDueStats
} = require('../controllers/statsController');
const { protect } = require('../middleware/auth');

const router = express.Router();

/**
 * @route GET /api/stats/overview
 * @description 获取用户概览统计（总卡片数、已掌握、学习时长、今日学习）
 * @access 私密
 */
router.get('/overview', protect, getOverviewStats);

/**
 * @route GET /api/stats/mastery-trend
 * @description 获取掌握率趋势数据（按天/周/月）
 * @access 私密
 */
router.get('/mastery-trend', protect, getMasteryTrend);

/**
 * @route GET /api/stats/report
 * @description 获取周/月学习报告数据
 * @access 私密
 */
router.get('/report', protect, getStudyReport);

/**
 * @route GET /api/stats/report/pdf
 * @description 生成PDF报告
 * @access 私密
 */
router.get('/report/pdf', protect, generatePDFReport);

/**
 * @route GET /api/stats/export
 * @description 导出学习数据为JSON
 * @access 私密
 */
router.get('/export', protect, exportLearningData);

/**
 * @route GET /api/stats/review-due
 * @description 获取待复习卡片统计
 * @access 私密
 */
router.get('/review-due', protect, getReviewDueStats);

module.exports = router;
