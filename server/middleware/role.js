/**
 * 角色权限验证中间件
 * 功能：验证用户角色权限，限制特定接口的访问
 */

const asyncHandler = require('express-async-handler');
const { AppError } = require('./error');

/**
 * 角色权限验证中间件
 * @param  {...string} roles - 允许的角色列表
 * @returns {Function} Express 中间件函数
 * @example
 * router.get('/admin', protect, authorize('admin'), adminController.dashboard);
 */
const authorize = (...roles) => {
  return asyncHandler(async (req, res, next) => {
    if (!req.user) {
      return next(new AppError('请先登录以访问此资源', 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(
          `角色 '${req.user.role}' 没有权限访问此资源，需要角色: ${roles.join(', ')}`,
          403
        )
      );
    }

    next();
  });
};

/**
 * 超级管理员权限验证中间件
 * @returns {Function} Express 中间件函数
 * @description 仅超级管理员可以访问所有资源，包括管理其他管理员
 */
const requireSuperAdmin = asyncHandler(async (req, res, next) => {
  if (!req.user) {
    return next(new AppError('请先登录以访问此资源', 401));
  }

  if (req.user.role !== 'superadmin') {
    return next(new AppError('需要超级管理员权限', 403));
  }

  next();
});

/**
 * 验证用户是否为资源所有者或管理员
 * @param {Function} getOwnerId - 获取资源所有者 ID 的函数
 * @returns {Function} Express 中间件函数
 * @example
 * router.put('/:id', protect, isOwnerOrAdmin(getPostOwnerId), postController.updatePost);
 */
const isOwnerOrAdmin = (getOwnerId) => {
  return asyncHandler(async (req, res, next) => {
    if (!req.user) {
      return next(new AppError('请先登录以访问此资源', 401));
    }

    if (req.user.role === 'admin' || req.user.role === 'superadmin') {
      return next();
    }

    const ownerId = await getOwnerId(req);

    if (req.user.id !== ownerId.toString()) {
      return next(
        new AppError('您没有权限修改此资源，只有资源所有者可以操作', 403)
      );
    }

    next();
  });
};

/**
 * 验证用户是否已验证邮箱
 */
const requireVerified = asyncHandler(async (req, res, next) => {
  if (!req.user) {
    return next(new AppError('请先登录以访问此资源', 401));
  }

  if (!req.user.isVerified) {
    return next(
      new AppError('请先验证您的邮箱地址', 403)
    );
  }

  next();
});

module.exports = {
  authorize,
  requireSuperAdmin,
  isOwnerOrAdmin,
  requireVerified
};
