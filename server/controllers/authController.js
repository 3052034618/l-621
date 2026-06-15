/**
 * 认证控制器
 * 功能：处理用户注册、登录、登出、密码重置、邮箱验证等认证相关操作
 */

const asyncHandler = require('express-async-handler');
const crypto = require('crypto');
const User = require('../models/User');
const Token = require('../models/Token');
const { AppError } = require('../middleware/error');
const config = require('../config/config');
const { sendEmail } = require('../utils/emailService');

/**
 * @description 注册新用户
 * @route POST /api/auth/register
 * @access 公开
 */
const register = asyncHandler(async (req, res, next) => {
  const { username, email, password } = req.body;

  // 检查必填字段
  if (!username || !email || !password) {
    return next(new AppError('请填写所有必填字段', 400));
  }

  // 检查邮箱是否已存在
  const existingEmail = await User.findOne({ email });
  if (existingEmail) {
    return next(new AppError('该邮箱已被注册', 400));
  }

  // 检查用户名是否已存在
  const existingUsername = await User.findOne({ username });
  if (existingUsername) {
    return next(new AppError('该用户名已被使用', 400));
  }

  // 创建用户
  const user = await User.create({
    username,
    email,
    password
  });

  // 生成邮箱验证令牌
  const verificationToken = user.getVerificationToken();
  await user.save({ validateBeforeSave: false });

  // 发送验证邮件
  try {
    const verifyUrl = `${req.protocol}://${req.get('host')}/api/auth/verify-email/${verificationToken}`;
    await sendEmail({
      to: user.email,
      subject: '邮箱验证',
      text: `请点击以下链接验证您的邮箱: ${verifyUrl}\n该链接24小时内有效。`
    });
  } catch (err) {
    console.error('发送验证邮件失败:', err);
    // 邮件发送失败不影响注册流程
  }

  // 生成 JWT 令牌
  const token = user.getSignedJwtToken();

  // 设置 Cookie
  res.cookie('token', token, getCookieOptions());

  res.status(201).json({
    success: true,
    message: '注册成功',
    token,
    user: user.toPublicJSON()
  });
});

/**
 * @description 用户登录
 * @route POST /api/auth/login
 * @access 公开
 */
const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // 检查必填字段
  if (!email || !password) {
    return next(new AppError('请输入邮箱和密码', 400));
  }

  // 查找用户（包含密码字段）
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    return next(new AppError('邮箱或密码错误', 401));
  }

  // 验证密码
  const isPasswordMatch = await user.matchPassword(password);
  if (!isPasswordMatch) {
    return next(new AppError('邮箱或密码错误', 401));
  }

  // 检查账户是否激活
  if (!user.isActive) {
    return next(new AppError('账户已被禁用，请联系管理员', 401));
  }

  // 更新最后登录时间
  user.lastLogin = Date.now();
  await user.save({ validateBeforeSave: false });

  // 生成 JWT 令牌
  const token = user.getSignedJwtToken();

  // 设置 Cookie
  res.cookie('token', token, getCookieOptions());

  res.status(200).json({
    success: true,
    message: '登录成功',
    token,
    user: user.toPublicJSON()
  });
});

/**
 * @description 用户登出
 * @route POST /api/auth/logout
 * @access 私密
 */
const logout = asyncHandler(async (req, res, next) => {
  // 将当前令牌加入黑名单
  if (req.token && req.tokenExp) {
    await Token.revokeToken(
      req.token,
      req.user.id,
      new Date(req.tokenExp * 1000)
    );
  }

  // 清除 Cookie
  res.clearCookie('token');

  res.status(200).json({
    success: true,
    message: '登出成功'
  });
});

/**
 * @description 获取当前登录用户信息
 * @route GET /api/auth/me
 * @access 私密
 */
const getMe = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    user: req.user.toPublicJSON()
  });
});

/**
 * @description 更新用户密码
 * @route PUT /api/auth/update-password
 * @access 私密
 */
const updatePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  // 检查必填字段
  if (!currentPassword || !newPassword) {
    return next(new AppError('请输入当前密码和新密码', 400));
  }

  // 检查新密码长度
  if (newPassword.length < 6) {
    return next(new AppError('新密码至少6个字符', 400));
  }

  // 获取用户（包含密码）
  const user = await User.findById(req.user.id).select('+password');

  // 验证当前密码
  const isMatch = await user.matchPassword(currentPassword);
  if (!isMatch) {
    return next(new AppError('当前密码错误', 401));
  }

  // 更新密码
  user.password = newPassword;
  await user.save();

  // 撤销当前令牌
  if (req.token && req.tokenExp) {
    await Token.revokeToken(
      req.token,
      req.user.id,
      new Date(req.tokenExp * 1000)
    );
  }

  // 生成新令牌
  const token = user.getSignedJwtToken();
  res.cookie('token', token, getCookieOptions());

  res.status(200).json({
    success: true,
    message: '密码更新成功',
    token
  });
});

/**
 * @description 忘记密码
 * @route POST /api/auth/forgot-password
 * @access 公开
 */
const forgotPassword = asyncHandler(async (req, res, next) => {
  const { email } = req.body;

  if (!email) {
    return next(new AppError('请输入邮箱地址', 400));
  }

  const user = await User.findOne({ email });
  if (!user) {
    return next(new AppError('如果该邮箱已注册，我们将发送重置链接', 200));
  }

  // 生成重置令牌
  const resetToken = user.getResetPasswordToken();
  await user.save({ validateBeforeSave: false });

  // 发送重置邮件
  try {
    const resetUrl = `${req.protocol}://${req.get('host')}/api/auth/reset-password/${resetToken}`;
    await sendEmail({
      to: user.email,
      subject: '密码重置',
      text: `请点击以下链接重置您的密码: ${resetUrl}\n该链接10分钟内有效。`
    });

    res.status(200).json({
      success: true,
      message: '密码重置链接已发送到您的邮箱'
    });
  } catch (err) {
    // 发送失败，清除令牌
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });

    return next(new AppError('邮件发送失败，请稍后重试', 500));
  }
});

/**
 * @description 重置密码
 * @route PUT /api/auth/reset-password/:resetToken
 * @access 公开
 */
const resetPassword = asyncHandler(async (req, res, next) => {
  const { password } = req.body;
  const { resetToken } = req.params;

  if (!password) {
    return next(new AppError('请输入新密码', 400));
  }

  if (password.length < 6) {
    return next(new AppError('密码至少6个字符', 400));
  }

  // 加密令牌进行查找
  const hashedToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() }
  });

  if (!user) {
    return next(new AppError('重置链接无效或已过期', 400));
  }

  // 更新密码
  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  // 撤销用户所有令牌
  await Token.revokeAllTokensForUser(user._id);

  res.status(200).json({
    success: true,
    message: '密码重置成功'
  });
});

/**
 * @description 验证邮箱
 * @route GET /api/auth/verify-email/:verificationToken
 * @access 公开
 */
const verifyEmail = asyncHandler(async (req, res, next) => {
  const { verificationToken } = req.params;

  const hashedToken = crypto
    .createHash('sha256')
    .update(verificationToken)
    .digest('hex');

  const user = await User.findOne({
    verificationToken: hashedToken,
    verificationExpire: { $gt: Date.now() }
  });

  if (!user) {
    return next(new AppError('验证链接无效或已过期', 400));
  }

  // 标记邮箱为已验证
  user.isVerified = true;
  user.verificationToken = undefined;
  user.verificationExpire = undefined;
  await user.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: '邮箱验证成功'
  });
});

/**
 * @description 重新发送验证邮件
 * @route POST /api/auth/resend-verification
 * @access 私密
 */
const resendVerification = asyncHandler(async (req, res, next) => {
  if (req.user.isVerified) {
    return next(new AppError('您的邮箱已经验证过了', 400));
  }

  const verificationToken = req.user.getVerificationToken();
  await req.user.save({ validateBeforeSave: false });

  try {
    const verifyUrl = `${req.protocol}://${req.get('host')}/api/auth/verify-email/${verificationToken}`;
    await sendEmail({
      to: req.user.email,
      subject: '邮箱验证',
      text: `请点击以下链接验证您的邮箱: ${verifyUrl}\n该链接24小时内有效。`
    });

    res.status(200).json({
      success: true,
      message: '验证邮件已重新发送'
    });
  } catch (err) {
    return next(new AppError('邮件发送失败，请稍后重试', 500));
  }
});

/**
 * 获取 Cookie 配置选项
 * @returns {Object} Cookie 选项
 */
const getCookieOptions = () => {
  return {
    expires: new Date(
      Date.now() + config.jwt.cookieExpire * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
    secure: config.server.isProduction,
    sameSite: config.server.isProduction ? 'strict' : 'lax'
  };
};

module.exports = {
  register,
  login,
  logout,
  getMe,
  updatePassword,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerification
};
