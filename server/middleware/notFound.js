/**
 * 404 路由未找到中间件
 * 功能：处理所有未匹配到的路由，返回统一的 404 响应
 */

const { AppError } = require('./error');

/**
 * 404 处理中间件
 * @param {Object} req - 请求对象
 * @param {Object} res - 响应对象
 * @param {Function} next - 下一个中间件
 */
const notFound = (req, res, next) => {
  const message = `未找到 ${req.method} ${req.originalUrl} 路由`;
  next(new AppError(message, 404));
};

module.exports = { notFound };
