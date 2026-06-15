// 通用工具函数
// 提供时间格式化、数字格式化、内容验证和文件处理等通用功能

import { message } from 'antd';

// ============================================================
// 时间格式化
// ============================================================

/**
 * 格式化日期时间
 * @param {Date|string|number} date - 日期对象、时间字符串或时间戳
 * @param {string} format - 格式化模板，默认 'YYYY-MM-DD HH:mm:ss'
 * @returns {string} 格式化后的日期字符串
 */
export const formatDate = (date, format = 'YYYY-MM-DD HH:mm:ss') => {
  if (!date) return '-';

  const d = new Date(date);
  if (isNaN(d.getTime())) return '-';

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
 * 格式化持续时间（秒转换为时分秒）
 * @param {number} seconds - 秒数
 * @param {boolean} showSeconds - 是否显示秒，默认 true
 * @returns {string} 格式化后的持续时间
 */
export const formatDuration = (seconds, showSeconds = true) => {
  if (!seconds || seconds < 0) return '0秒';

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  const parts = [];
  if (hours > 0) parts.push(`${hours}小时`);
  if (minutes > 0) parts.push(`${minutes}分钟`);
  if (showSeconds && secs > 0) parts.push(`${secs}秒`);

  if (parts.length === 0) return '0秒';
  return parts.join('');
};

/**
 * 格式化相对时间
 * @param {Date|string|number} date - 日期对象、时间字符串或时间戳
 * @returns {string} 相对时间描述，如 "刚刚"、"5分钟前"、"3天前"
 */
export const formatRelativeTime = (date) => {
  if (!date) return '-';

  const d = new Date(date);
  if (isNaN(d.getTime())) return '-';

  const now = new Date();
  const diff = now.getTime() - d.getTime();

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30);
  const years = Math.floor(months / 12);

  if (seconds < 60) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 30) return `${days}天前`;
  if (months < 12) return `${months}个月前`;
  return `${years}年前`;
};

// ============================================================
// 数字格式化
// ============================================================

/**
 * 格式化数字
 * @param {number} num - 数字
 * @param {number} decimals - 小数位数，默认 0
 * @returns {string} 格式化后的数字字符串，包含千分位分隔符
 */
export const formatNumber = (num, decimals = 0) => {
  if (num === null || num === undefined || isNaN(num)) return '0';

  const number = Number(num);
  return number.toLocaleString('zh-CN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
};

// ============================================================
// 卡片内容验证
// ============================================================

/**
 * 验证卡片内容
 * @param {Object} card - 卡片对象
 * @param {string} card.front - 卡片正面内容
 * @param {string} card.back - 卡片背面内容
 * @returns {Object} 验证结果 { valid: boolean, message: string }
 */
export const validateCardContent = (card) => {
  const { front, back } = card || {};

  // 验证正面内容
  if (!front || !front.trim()) {
    return {
      valid: false,
      message: '卡片正面内容不能为空'
    };
  }

  if (front.trim().length > 500) {
    return {
      valid: false,
      message: '卡片正面内容不能超过500字符'
    };
  }

  // 验证背面内容
  if (!back || !back.trim()) {
    return {
      valid: false,
      message: '卡片背面内容不能为空'
    };
  }

  if (back.trim().length > 2000) {
    return {
      valid: false,
      message: '卡片背面内容不能超过2000字符'
    };
  }

  return {
    valid: true,
    message: '验证通过'
  };
};

/**
 * 验证卡片组信息
 * @param {Object} deck - 卡片组对象
 * @param {string} deck.name - 卡片组名称
 * @param {string} deck.description - 卡片组描述
 * @returns {Object} 验证结果 { valid: boolean, message: string }
 */
export const validateDeckInfo = (deck) => {
  const { name, description } = deck || {};

  // 验证名称
  if (!name || !name.trim()) {
    return {
      valid: false,
      message: '卡片组名称不能为空'
    };
  }

  if (name.trim().length < 2) {
    return {
      valid: false,
      message: '卡片组名称至少需要2个字符'
    };
  }

  if (name.trim().length > 100) {
    return {
      valid: false,
      message: '卡片组名称不能超过100字符'
    };
  }

  // 验证描述
  if (description && description.trim().length > 500) {
    return {
      valid: false,
      message: '卡片组描述不能超过500字符'
    };
  }

  return {
    valid: true,
    message: '验证通过'
  };
};

// ============================================================
// 文件上传处理
// ============================================================

/**
 * 验证文件类型
 * @param {File} file - 文件对象
 * @param {string[]} allowedTypes - 允许的文件类型数组
 * @returns {boolean} 是否允许
 */
export const validateFileType = (file, allowedTypes) => {
  if (!file || !allowedTypes || allowedTypes.length === 0) return false;

  const fileType = file.type;
  const fileName = file.name.toLowerCase();

  // 检查 MIME 类型或文件扩展名
  return allowedTypes.some(type => {
    if (type.startsWith('.')) {
      // 按扩展名检查
      return fileName.endsWith(type.toLowerCase());
    }
    // 按 MIME 类型检查
    return fileType.startsWith(type) || fileType === type;
  });
};

/**
 * 验证文件大小
 * @param {File} file - 文件对象
 * @param {number} maxSize - 最大文件大小（字节）
 * @returns {boolean} 是否符合大小限制
 */
export const validateFileSize = (file, maxSize) => {
  if (!file) return false;
  return file.size <= maxSize;
};

/**
 * 格式化文件大小
 * @param {number} bytes - 字节数
 * @returns {string} 格式化后的文件大小字符串
 */
export const formatFileSize = (bytes) => {
  if (!bytes || bytes <= 0) return '0 B';

  const units = ['B', 'KB', 'MB', 'GB'];
  let size = bytes;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }

  return `${size.toFixed(2)} ${units[unitIndex]}`;
};

/**
 * 处理文件上传前的验证
 * @param {File} file - 文件对象
 * @param {Object} options - 验证选项
 * @param {string[]} options.allowedTypes - 允许的文件类型
 * @param {number} options.maxSize - 最大文件大小（字节）
 * @returns {Object} 验证结果 { valid: boolean, message: string }
 */
export const beforeUpload = (file, options = {}) => {
  const { allowedTypes, maxSize } = options;

  // 验证文件类型
  if (allowedTypes && allowedTypes.length > 0) {
    const isValidType = validateFileType(file, allowedTypes);
    if (!isValidType) {
      message.error(`只能上传 ${allowedTypes.join(', ')} 格式的文件`);
      return {
        valid: false,
        message: `文件类型不支持，只能上传 ${allowedTypes.join(', ')} 格式`
      };
    }
  }

  // 验证文件大小
  if (maxSize) {
    const isValidSize = validateFileSize(file, maxSize);
    if (!isValidSize) {
      message.error(`文件大小不能超过 ${formatFileSize(maxSize)}`);
      return {
        valid: false,
        message: `文件大小不能超过 ${formatFileSize(maxSize)}`
      };
    }
  }

  return {
    valid: true,
    message: '验证通过'
  };
};

/**
 * 读取文件为文本
 * @param {File} file - 文件对象
 * @returns {Promise<string>} 文件内容
 */
export const readFileAsText = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      resolve(e.target.result);
    };

    reader.onerror = (e) => {
      reject(new Error('文件读取失败'));
    };

    reader.readAsText(file);
  });
};

/**
 * 解析 CSV 文件内容为卡片数据
 * @param {string} csvText - CSV 文本内容
 * @returns {Object[]} 卡片数据数组
 */
export const parseCSVToCards = (csvText) => {
  if (!csvText) return [];

  const lines = csvText.trim().split('\n');
  const cards = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // 支持逗号或制表符分隔
    const parts = line.split(/[,\t]/);
    if (parts.length >= 2) {
      const front = parts[0].trim().replace(/^["']|["']$/g, '');
      const back = parts.slice(1).join(',').trim().replace(/^["']|["']$/g, '');

      if (front && back) {
        cards.push({ front, back });
      }
    }
  }

  return cards;
};

/**
 * 触发文件下载
 * @param {Blob|string} content - 文件内容或 URL
 * @param {string} fileName - 文件名
 * @param {string} mimeType - MIME 类型
 */
export const downloadFile = (content, fileName, mimeType = 'application/octet-stream') => {
  let url;

  if (typeof content === 'string') {
    // 如果是 URL，直接使用
    url = content;
  } else {
    // 如果是 Blob，创建临时 URL
    const blob = new Blob([content], { type: mimeType });
    url = URL.createObjectURL(blob);
  }

  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // 释放临时 URL
  if (typeof content !== 'string') {
    URL.revokeObjectURL(url);
  }
};
