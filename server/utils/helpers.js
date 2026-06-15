/**
 * 通用工具函数
 * 功能：提供常用的辅助函数
 */

const crypto = require('crypto');

/**
 * 生成随机字符串
 * @param {number} length - 字符串长度
 * @returns {string} 随机字符串
 */
const generateRandomString = (length = 20) => {
  return crypto.randomBytes(length).toString('hex');
};

/**
 * 生成随机数字
 * @param {number} min - 最小值
 * @param {number} max - 最大值
 * @returns {number} 随机数字
 */
const generateRandomNumber = (min, max) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

/**
 * 生成验证码（6位数字）
 * @returns {string} 6位数字验证码
 */
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * 格式化日期
 * @param {Date} date - 日期对象
 * @param {string} format - 格式化字符串
 * @returns {string} 格式化后的日期字符串
 */
const formatDate = (date, format = 'YYYY-MM-DD HH:mm:ss') => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');

  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
};

/**
 * 计算相对时间
 * @param {Date} date - 日期对象
 * @returns {string} 相对时间字符串
 */
const timeAgo = (date) => {
  const now = new Date();
  const diff = now - new Date(date);
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);

  if (seconds < 60) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;
  if (weeks < 4) return `${weeks}周前`;
  if (months < 12) return `${months}个月前`;
  return `${years}年前`;
};

/**
 * 隐藏邮箱（中间用星号代替）
 * @param {string} email - 邮箱地址
 * @returns {string} 隐藏后的邮箱
 */
const maskEmail = (email) => {
  if (!email) return '';
  const [name, domain] = email.split('@');
  if (name.length <= 2) return email;
  const maskedName = name[0] + '*'.repeat(name.length - 2) + name[name.length - 1];
  return `${maskedName}@${domain}`;
};

/**
 * 隐藏手机号（中间用星号代替）
 * @param {string} phone - 手机号码
 * @returns {string} 隐藏后的手机号
 */
const maskPhone = (phone) => {
  if (!phone || phone.length < 7) return phone;
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
};

/**
 * 分页参数解析
 * @param {Object} query - 查询参数
 * @returns {Object} 分页参数
 */
const parsePagination = (query) => {
  const page = parseInt(query.page) || 1;
  const limit = parseInt(query.limit) || 10;
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

/**
 * 构建排序参数
 * @param {string} sortStr - 排序字符串
 * @returns {Object} 排序参数
 */
const parseSort = (sortStr) => {
  if (!sortStr) return { createdAt: -1 };
  const sort = {};
  sortStr.split(',').forEach((item) => {
    const [field, order] = item.split(':');
    sort[field] = order === 'asc' ? 1 : -1;
  });
  return sort;
};

/**
 * 清理对象中的 undefined 字段
 * @param {Object} obj - 目标对象
 * @returns {Object} 清理后的对象
 */
const cleanObject = (obj) => {
  const cleaned = {};
  Object.keys(obj).forEach((key) => {
    if (obj[key] !== undefined && obj[key] !== null && obj[key] !== '') {
      cleaned[key] = obj[key];
    }
  });
  return cleaned;
};

/**
 * 延迟执行
 * @param {number} ms - 延迟时间（毫秒）
 * @returns {Promise<void>}
 */
const sleep = (ms) => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

module.exports = {
  generateRandomString,
  generateRandomNumber,
  generateOTP,
  formatDate,
  timeAgo,
  maskEmail,
  maskPhone,
  parsePagination,
  parseSort,
  cleanObject,
  sleep
};
