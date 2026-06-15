/**
 * 认证路由
 * 功能：定义用户认证相关的 API 路由
 */

const express = require('express');
const {
  register,
  login,
  logout,
  getMe,
  updatePassword,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerification
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

/**
 * @route POST /api/auth/register
 * @description 注册新用户
 * @access 公开
 */
router.post('/register', register);

/**
 * @route POST /api/auth/login
 * @description 用户登录
 * @access 公开
 */
router.post('/login', login);

/**
 * @route POST /api/auth/logout
 * @description 用户登出
 * @access 私密
 */
router.post('/logout', protect, logout);

/**
 * @route GET /api/auth/me
 * @description 获取当前登录用户信息
 * @access 私密
 */
router.get('/me', protect, getMe);

/**
 * @route PUT /api/auth/update-password
 * @description 更新用户密码
 * @access 私密
 */
router.put('/update-password', protect, updatePassword);

/**
 * @route POST /api/auth/forgot-password
 * @description 忘记密码，发送重置链接
 * @access 公开
 */
router.post('/forgot-password', forgotPassword);

/**
 * @route PUT /api/auth/reset-password/:resetToken
 * @description 重置密码
 * @access 公开
 */
router.put('/reset-password/:resetToken', resetPassword);

/**
 * @route GET /api/auth/verify-email/:verificationToken
 * @description 验证邮箱
 * @access 公开
 */
router.get('/verify-email/:verificationToken', verifyEmail);

/**
 * @route POST /api/auth/resend-verification
 * @description 重新发送验证邮件
 * @access 私密
 */
router.post('/resend-verification', protect, resendVerification);

module.exports = router;
