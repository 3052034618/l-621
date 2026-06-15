/**
 * 用户控制器
 * 功能：处理用户资料管理、用户列表、头像上传等操作
 */

const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const { AppError } = require('../middleware/error');

/**
 * @description 获取用户列表（管理员）
 * @route GET /api/users
 * @access 私密 - 管理员
 */
const getUsers = asyncHandler(async (req, res, next) => {
  // 解析查询参数
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const sort = req.query.sort || '-createdAt';
  const keyword = req.query.keyword || '';
  const role = req.query.role || '';

  // 构建查询条件
  const query = {};

  // 关键字搜索（用户名或邮箱）
  if (keyword) {
    query.$or = [
      { username: { $regex: keyword, $options: 'i' } },
      { email: { $regex: keyword, $options: 'i' } }
    ];
  }

  // 角色过滤
  if (role) {
    query.role = role;
  }

  // 计算跳过的文档数
  const skip = (page - 1) * limit;

  // 执行查询
  const users = await User.find(query)
    .sort(sort)
    .skip(skip)
    .limit(limit)
    .select('-password -resetPasswordToken -resetPasswordExpire -verificationToken -verificationExpire');

  // 获取总数
  const total = await User.countDocuments(query);

  res.status(200).json({
    success: true,
    count: users.length,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    data: users
  });
});

/**
 * @description 获取单个用户详情
 * @route GET /api/users/:id
 * @access 私密
 */
const getUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id).select(
    '-password -resetPasswordToken -resetPasswordExpire -verificationToken -verificationExpire'
  );

  if (!user) {
    return next(new AppError('用户不存在', 404));
  }

  res.status(200).json({
    success: true,
    data: user
  });
});

/**
 * @description 更新当前用户资料
 * @route PUT /api/users/profile
 * @access 私密
 */
const updateProfile = asyncHandler(async (req, res, next) => {
  const { username, email } = req.body;

  // 不允许修改敏感字段
  const updateData = {};
  if (username !== undefined) updateData.username = username;
  if (email !== undefined) updateData.email = email;

  // 如果修改了邮箱，需要重新验证
  if (email && email !== req.user.email) {
    // 检查邮箱是否已被其他用户使用
    const existingUser = await User.findOne({ email, _id: { $ne: req.user.id } });
    if (existingUser) {
      return next(new AppError('该邮箱已被注册', 400));
    }
    updateData.isVerified = false;
  }

  // 如果修改了用户名，检查是否已被使用
  if (username && username !== req.user.username) {
    const existingUser = await User.findOne({ username, _id: { $ne: req.user.id } });
    if (existingUser) {
      return next(new AppError('该用户名已被使用', 400));
    }
  }

  // 更新用户
  const user = await User.findByIdAndUpdate(
    req.user.id,
    updateData,
    {
      new: true,
      runValidators: true,
      context: 'query'
    }
  ).select('-password');

  res.status(200).json({
    success: true,
    message: '资料更新成功',
    data: user
  });
});

/**
 * @description 更新用户头像
 * @route POST /api/users/avatar
 * @access 私密
 */
const updateAvatar = asyncHandler(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('请上传头像图片', 400));
  }

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { avatar: req.fileUrl },
    { new: true }
  ).select('-password');

  res.status(200).json({
    success: true,
    message: '头像更新成功',
    avatar: req.fileUrl,
    data: user
  });
});

/**
 * @description 更新用户（管理员）
 * @route PUT /api/users/:id
 * @access 私密 - 管理员
 */
const updateUser = asyncHandler(async (req, res, next) => {
  const { username, email, role, isActive } = req.body;

  const updateData = {};
  if (username !== undefined) updateData.username = username;
  if (email !== undefined) updateData.email = email;
  if (role !== undefined) updateData.role = role;
  if (isActive !== undefined) updateData.isActive = isActive;

  const user = await User.findByIdAndUpdate(
    req.params.id,
    updateData,
    {
      new: true,
      runValidators: true,
      context: 'query'
    }
  ).select('-password');

  if (!user) {
    return next(new AppError('用户不存在', 404));
  }

  res.status(200).json({
    success: true,
    message: '用户更新成功',
    data: user
  });
});

/**
 * @description 删除用户（管理员）
 * @route DELETE /api/users/:id
 * @access 私密 - 管理员
 */
const deleteUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(new AppError('用户不存在', 404));
  }

  // 不允许删除自己
  if (req.params.id === req.user.id) {
    return next(new AppError('不能删除自己的账户', 400));
  }

  // 不允许删除其他管理员
  if (user.role === 'admin' && req.user.role !== 'superadmin') {
    return next(new AppError('没有权限删除管理员账户', 403));
  }

  await User.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: '用户删除成功'
  });
});

/**
 * @description 获取用户统计信息（管理员）
 * @route GET /api/users/stats/summary
 * @access 私密 - 管理员
 */
const getUserStats = asyncHandler(async (req, res, next) => {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  // 总用户数
  const totalUsers = await User.countDocuments();

  // 活跃用户数
  const activeUsers = await User.countDocuments({ isActive: true });

  // 已验证用户数
  const verifiedUsers = await User.countDocuments({ isVerified: true });

  // 管理员用户数
  const adminUsers = await User.countDocuments({ role: 'admin' });

  // 普通用户数
  const regularUsers = await User.countDocuments({ role: 'user' });

  // 近30天新增用户数
  const newUsersLast30Days = await User.countDocuments({
    createdAt: { $gte: thirtyDaysAgo }
  });

  res.status(200).json({
    success: true,
    data: {
      totalUsers,
      activeUsers,
      verifiedUsers,
      adminUsers,
      regularUsers,
      newUsersLast30Days
    }
  });
});

module.exports = {
  getUsers,
  getUser,
  updateProfile,
  updateAvatar,
  updateUser,
  deleteUser,
  getUserStats
};
