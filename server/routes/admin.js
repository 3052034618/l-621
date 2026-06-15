/**
 * 管理员路由
 * 功能：定义管理员后台相关的 API 路由（需要 admin 角色）
 */

const express = require('express');
const {
  getPendingCommunityDecks,
  approveCommunityDeck,
  rejectCommunityDeck,
  getActivityStats,
  getUsers,
  disableUser,
  enableUser,
  getStatsOverview
} = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

const router = express.Router();

// 所有管理员路由都需要登录和 admin 角色
router.use(protect);
router.use(authorize('admin'));

/**
 * @route GET /api/admin/stats/overview
 * @description 获取平台统计概览
 * @access 私密 - 管理员
 */
router.get('/stats/overview', getStatsOverview);

/**
 * @route GET /api/admin/stats/activity
 * @description 获取平台活跃度统计
 * @access 私密 - 管理员
 */
router.get('/stats/activity', getActivityStats);

/**
 * @route GET /api/admin/community/pending
 * @description 获取待审核的社区卡片组列表
 * @access 私密 - 管理员
 */
router.get('/community/pending', getPendingCommunityDecks);

/**
 * @route PUT /api/admin/community/:id/approve
 * @description 审核通过社区卡片组
 * @access 私密 - 管理员
 */
router.put('/community/:id/approve', approveCommunityDeck);

/**
 * @route PUT /api/admin/community/:id/reject
 * @description 审核拒绝社区卡片组
 * @access 私密 - 管理员
 */
router.put('/community/:id/reject', rejectCommunityDeck);

/**
 * @route GET /api/admin/users
 * @description 获取用户列表（管理员）
 * @access 私密 - 管理员
 */
router.get('/users', getUsers);

/**
 * @route PUT /api/admin/users/:id/disable
 * @description 禁用用户
 * @access 私密 - 管理员
 */
router.put('/users/:id/disable', disableUser);

/**
 * @route PUT /api/admin/users/:id/enable
 * @description 启用用户
 * @access 私密 - 管理员
 */
router.put('/users/:id/enable', enableUser);

module.exports = router;
