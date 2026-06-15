/**
 * JWT 认证中间件
 * 功能：验证请求中的 JWT 令牌，将用户信息挂载到 req 对象
 */

const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Token = require('../models/Token');
const config = require('../config/config');

/**
 * 保护路由：验证 JWT 令牌
 * @description 验证 Authorization header 中的 Bearer token，将用户信息挂载到 req.user
 */
const protect = asyncHandler(async (req, res, next) => {
  let token;

  // 从 Authorization header 中提取 token
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  // 也可以从 cookie 中获取 token
  if (!token && req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  // 检查 token 是否存在
  if (!token) {
    res.status(401);
    throw new Error('未授权访问，请先登录');
  }

  try {
    // 检查 token 是否已被撤销
    const isRevoked = await Token.isTokenRevoked(token);
    if (isRevoked) {
      res.status(401);
      throw new Error('令牌已失效，请重新登录');
    }

    // 验证 token
    const decoded = jwt.verify(token, config.jwt.secret);

    // 获取用户信息（排除密码）
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      res.status(401);
      throw new Error('用户不存在');
    }

    // 检查用户账户是否激活
    if (!user.isActive) {
      res.status(401);
      throw new Error('账户已被禁用，请联系管理员');
    }

    // 将用户信息和 token 挂载到 req 对象
    req.user = user;
    req.token = token;
    req.tokenExp = decoded.exp;

    next();
  } catch (err) {
    res.status(401);
    if (err.name === 'JsonWebTokenError') {
      throw new Error('无效的令牌，请重新登录');
    } else if (err.name === 'TokenExpiredError') {
      throw new Error('令牌已过期，请重新登录');
    }
    throw new Error('认证失败，请重新登录');
  }
});

/**
 * 可选认证中间件：如果有 token 则解析，没有则继续
 * @description 用于某些需要可选认证的接口，如公开接口但需要区分用户
 */
const optionalAuth = asyncHandler(async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  if (token) {
    try {
      const decoded = jwt.verify(token, config.jwt.secret);
      const user = await User.findById(decoded.id).select('-password');

      if (user && user.isActive) {
        req.user = user;
        req.token = token;
      }
    } catch (err) {
      // token 无效时不报错，继续处理
    }
  }

  next();
});

module.exports = { protect, optionalAuth };
