/**
 * 日志工具
 * 功能：统一的日志输出工具，支持不同级别的日志
 */

const config = require('../config/config');
const fs = require('fs');
const path = require('path');

// 确保日志目录存在
const logDir = path.dirname(config.logging.logFile);
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

/**
 * 日志级别
 */
const LOG_LEVELS = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3
};

/**
 * 获取当前时间戳
 * @returns {string} 格式化的时间戳
 */
const getTimestamp = () => {
  return new Date().toISOString();
};

/**
 * 格式化日志消息
 * @param {string} level - 日志级别
 * @param {string} message - 日志消息
 * @param {Object} meta - 附加信息
 * @returns {string} 格式化的日志字符串
 */
const formatLogMessage = (level, message, meta) => {
  const timestamp = getTimestamp();
  const metaStr = meta ? ` ${JSON.stringify(meta)}` : '';
  return `[${timestamp}] [${level.toUpperCase()}] ${message}${metaStr}\n`;
};

/**
 * 写入日志文件
 * @param {string} message - 日志消息
 */
const writeToFile = (message) => {
  try {
    fs.appendFileSync(config.logging.logFile, message);
  } catch (err) {
    console.error('写入日志文件失败:', err);
  }
};

/**
 * 记录日志
 * @param {string} level - 日志级别
 * @param {string} message - 日志消息
 * @param {Object} meta - 附加信息
 */
const log = (level, message, meta) => {
  const currentLevel = LOG_LEVELS[config.logging.level] || LOG_LEVELS.info;
  const messageLevel = LOG_LEVELS[level] || LOG_LEVELS.info;

  if (messageLevel <= currentLevel) {
    const formattedMessage = formatLogMessage(level, message, meta);

    // 输出到控制台
    if (level === 'error') {
      console.error(formattedMessage);
    } else if (level === 'warn') {
      console.warn(formattedMessage);
    } else {
      console.log(formattedMessage);
    }

    // 写入日志文件
    if (!config.server.isDevelopment) {
      writeToFile(formattedMessage);
    }
  }
};

/**
 * 记录错误日志
 * @param {string} message - 日志消息
 * @param {Object} meta - 附加信息
 */
const error = (message, meta) => log('error', message, meta);

/**
 * 记录警告日志
 * @param {string} message - 日志消息
 * @param {Object} meta - 附加信息
 */
const warn = (message, meta) => log('warn', message, meta);

/**
 * 记录信息日志
 * @param {string} message - 日志消息
 * @param {Object} meta - 附加信息
 */
const info = (message, meta) => log('info', message, meta);

/**
 * 记录调试日志
 * @param {string} message - 日志消息
 * @param {Object} meta - 附加信息
 */
const debug = (message, meta) => log('debug', message, meta);

module.exports = {
  error,
  warn,
  info,
  debug,
  log
};
