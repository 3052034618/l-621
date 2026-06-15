/**
 * 数据验证工具
 * 功能：提供常用的数据验证函数
 */

const validator = require('validator');

/**
 * 验证邮箱格式
 * @param {string} email - 邮箱地址
 * @returns {boolean} 是否有效
 */
const isValidEmail = (email) => {
  return validator.isEmail(email);
};

/**
 * 验证密码强度
 * 要求：至少6位，包含字母和数字
 * @param {string} password - 密码
 * @returns {Object} 验证结果
 */
const validatePassword = (password) => {
  const errors = [];

  if (!password || password.length < 6) {
    errors.push('密码至少6个字符');
  }

  if (!/[a-zA-Z]/.test(password)) {
    errors.push('密码必须包含至少一个字母');
  }

  if (!/[0-9]/.test(password)) {
    errors.push('密码必须包含至少一个数字');
  }

  return {
    valid: errors.length === 0,
    errors,
    strength: getPasswordStrength(password)
  };
};

/**
 * 获取密码强度
 * @param {string} password - 密码
 * @returns {string} 强度等级: weak | medium | strong
 */
const getPasswordStrength = (password) => {
  let score = 0;

  if (!password) return 'weak';
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;

  if (score <= 2) return 'weak';
  if (score <= 3) return 'medium';
  return 'strong';
};

/**
 * 验证用户名
 * 要求：3-50位，字母、数字、下划线
 * @param {string} username - 用户名
 * @returns {Object} 验证结果
 */
const validateUsername = (username) => {
  const errors = [];

  if (!username) {
    errors.push('用户名不能为空');
    return { valid: false, errors };
  }

  if (username.length < 3) {
    errors.push('用户名至少3个字符');
  }

  if (username.length > 50) {
    errors.push('用户名不能超过50个字符');
  }

  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    errors.push('用户名只能包含字母、数字和下划线');
  }

  return {
    valid: errors.length === 0,
    errors
  };
};

/**
 * 验证手机号（中国）
 * @param {string} phone - 手机号码
 * @returns {boolean} 是否有效
 */
const isValidPhone = (phone) => {
  return /^1[3-9]\d{9}$/.test(phone);
};

/**
 * 验证身份证号（中国）
 * @param {string} idCard - 身份证号
 * @returns {boolean} 是否有效
 */
const isValidIdCard = (idCard) => {
  return /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/.test(idCard);
};

/**
 * 验证URL
 * @param {string} url - URL地址
 * @returns {boolean} 是否有效
 */
const isValidUrl = (url) => {
  return validator.isURL(url);
};

/**
 * 验证IP地址
 * @param {string} ip - IP地址
 * @returns {boolean} 是否有效
 */
const isValidIP = (ip) => {
  return validator.isIP(ip);
};

/**
 * 验证MongoDB ObjectId
 * @param {string} id - ObjectId
 * @returns {boolean} 是否有效
 */
const isValidObjectId = (id) => {
  return /^[0-9a-fA-F]{24}$/.test(id);
};

/**
 * 验证文件类型
 * @param {string} mimeType - 文件MIME类型
 * @param {string[]} allowedTypes - 允许的类型列表
 * @returns {boolean} 是否允许
 */
const isValidFileType = (mimeType, allowedTypes) => {
  return allowedTypes.includes(mimeType);
};

/**
 * 验证文件大小
 * @param {number} size - 文件大小（字节）
 * @param {number} maxSize - 最大允许大小（字节）
 * @returns {boolean} 是否允许
 */
const isValidFileSize = (size, maxSize) => {
  return size <= maxSize;
};

module.exports = {
  isValidEmail,
  validatePassword,
  getPasswordStrength,
  validateUsername,
  isValidPhone,
  isValidIdCard,
  isValidUrl,
  isValidIP,
  isValidObjectId,
  isValidFileType,
  isValidFileSize
};
