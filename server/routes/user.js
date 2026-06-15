/**
 * 用户路由
 * 功能：定义用户管理相关的 API 路由
 */

const express = require('express');
const {
  getUsers,
  getUser,
  updateProfile,
  updateAvatar,
  updateUser,
  deleteUser,
  getUserStats
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const { uploadSingle, handleUpload } = require('../middleware/upload');

const router = express.Router();

/**
 * @route GET /api/users
 * @description 获取用户列表（管理员）
 * @access 私密 - 管理员
 */
router.get('/', protect, authorize('admin'), getUsers);

/**
 * @route GET /api/users/stats/summary
 * @description 获取用户统计信息（管理员）
 * @access 私密 - 管理员
 */
router.get('/stats/summary', protect, authorize('admin'), getUserStats);

/**
 * @route GET /api/users/:id
 * @description 获取单个用户详情
 * @access 私密
 */
router.get('/:id', protect, getUser);

/**
 * @route PUT /api/users/profile
 * @description 更新当前用户资料
 * @access 私密
 */
router.put('/profile', protect, updateProfile);

/**
 * @route POST /api/users/avatar
 * @description 更新用户头像
 * @access 私密
 */
router.post(
  '/avatar',
  protect,
  handleUpload(uploadSingle('avatar'))
);

/**
 * @route PUT /api/users/:id
 * @description 更新用户（管理员）
 * @access 私密 - 管理员
 */
router.put('/:id', protect, authorize('admin'), updateUser);

/**
 * @route DELETE /api/users/:id
 * @description 删除用户（管理员）
 * @access 私密 - 管理员
 */
router.delete('/:id', protect, authorize('admin'), deleteUser);

module.exports = router;
