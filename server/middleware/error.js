/**
 * 全局错误处理中间件
 * 功能：统一处理应用中的错误，返回格式化的错误响应
 */

const config = require('../config/config');

/**
 * 自定义错误类
 */
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * 全局错误处理中间件
 * @param {Error} err - 错误对象
 * @param {Object} req - 请求对象
 * @param {Object} res - 响应对象
 * @param {Function} next - 下一个中间件
 */
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // 打印错误日志（开发环境）
  if (config.server.isDevelopment) {
    console.error('❌ 错误详情:');
    console.error(err);
  }

  // ==================== MongoDB 错误处理 ====================

  // CastError: 无效的 ObjectId
  if (err.name === 'CastError') {
    const message = `无效的资源 ID: ${err.value}`;
    error = new AppError(message, 400);
  }

  // ValidationError: 数据验证失败
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((val) => val.message);
    const message = `数据验证失败: ${messages.join(', ')}`;
    error = new AppError(message, 400);
  }

  // MongoServerError: 重复键值
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const value = err.keyValue[field];
    const message = `字段 '${field}' 的值 '${value}' 已存在，请使用其他值`;
    error = new AppError(message, 400);
  }

  // ==================== JWT 错误处理 ====================

  if (err.name === 'JsonWebTokenError') {
    error = new AppError('无效的令牌，请重新登录', 401);
  }

  if (err.name === 'TokenExpiredError') {
    error = new AppError('令牌已过期，请重新登录', 401);
  }

  // ==================== Multer 文件上传错误处理 ====================

  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      error = new AppError('文件过大，请上传小于 5MB 的文件', 400);
    } else if (err.code === 'LIMIT_FILE_COUNT') {
      error = new AppError('文件数量超出限制', 400);
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      error = new AppError('意外的文件字段', 400);
    } else {
      error = new AppError(`文件上传错误: ${err.message}`, 400);
    }
  }

  // ==================== 构造响应 ====================

  const statusCode = error.statusCode || 500;
  const status = error.status || 'error';

  res.status(statusCode).json({
    success: false,
    status,
    message: error.message || '服务器内部错误',
    // 开发环境返回堆栈信息
    ...(config.server.isDevelopment && { stack: err.stack })
  });
};

module.exports = errorHandler;
module.exports.AppError = AppError;
