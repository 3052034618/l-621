/**
 * 文件上传中间件
 * 功能：基于 Multer 处理文件上传，支持文件类型验证、大小限制
 */

const multer = require('multer');
const path = require('path');
const fs = require('fs');
const config = require('../config/config');
const { AppError } = require('./error');

// 确保上传目录存在
const uploadDir = config.upload.uploadPath;
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

/**
 * 磁盘存储配置
 */
const storage = multer.diskStorage({
  /**
   * 设置文件存储路径
   */
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  /**
   * 设置文件名
   */
  filename: (req, file, cb) => {
    // 生成唯一文件名: 时间戳 + 随机数 + 原文件扩展名
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname).toLowerCase();
    const filename = `${uniqueSuffix}${ext}`;
    cb(null, filename);
  }
});

/**
 * 文件过滤器：验证文件类型
 */
const fileFilter = (req, file, cb) => {
  // 允许的文件类型
  const allowedTypes = config.upload.allowedTypes;

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new AppError(
        `不支持的文件类型 '${file.mimetype}'，支持的类型: ${allowedTypes.join(', ')}`,
        400
      ),
      false
    );
  }
};

/**
 * 单文件上传中间件
 * @param {string} fieldName - 表单字段名
 * @returns {Function} Multer 中间件
 */
const uploadSingle = (fieldName = 'file') => {
  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: config.upload.maxFileSize
    }
  }).single(fieldName);
};

/**
 * 多文件上传中间件
 * @param {string} fieldName - 表单字段名
 * @param {number} maxCount - 最大文件数量
 * @returns {Function} Multer 中间件
 */
const uploadMultiple = (fieldName = 'files', maxCount = 5) => {
  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: config.upload.maxFileSize,
      files: maxCount
    }
  }).array(fieldName, maxCount);
};

/**
 * 处理文件上传结果的中间件
 * @description 包装 multer 中间件，统一处理上传错误
 */
const handleUpload = (uploadMiddleware) => {
  return (req, res, next) => {
    uploadMiddleware(req, res, (err) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          return next(err);
        }
        return next(err);
      }

      // 如果上传了文件，添加文件 URL 到 req 对象
      if (req.file) {
        req.fileUrl = `/uploads/${req.file.filename}`;
      }

      if (req.files) {
        req.fileUrls = req.files.map((file) => `/uploads/${file.filename}`);
      }

      next();
    });
  };
};

module.exports = {
  uploadSingle,
  uploadMultiple,
  handleUpload
};
