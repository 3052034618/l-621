/**
 * 全局配置文件
 * 功能：统一管理应用的配置项，从环境变量中读取并验证
 */

// 验证必要的环境变量
const requiredEnvVars = [
  'JWT_SECRET'
];

// 检查必需的环境变量是否存在
requiredEnvVars.forEach((varName) => {
  if (!process.env[varName]) {
    console.warn(`⚠️  环境变量 ${varName} 未设置，这可能导致功能异常`);
  }
});

const config = {
  // ==================== 服务器配置 ====================
  server: {
    port: parseInt(process.env.PORT) || 5000,
    nodeEnv: process.env.NODE_ENV || 'development',
    isProduction: process.env.NODE_ENV === 'production',
    isDevelopment: process.env.NODE_ENV === 'development',
    isTest: process.env.NODE_ENV === 'test'
  },

  // ==================== 数据库配置 ====================
  database: {
    uri: process.env.MONGO_URI || 'mongodb://localhost:27017/default-db'
  },

  // ==================== JWT 配置 ====================
  jwt: {
    secret: process.env.JWT_SECRET || 'fallback-secret-key-change-in-production',
    expire: process.env.JWT_EXPIRE || '30d',
    cookieExpire: parseInt(process.env.JWT_COOKIE_EXPIRE) || 30
  },

  // ==================== 安全配置 ====================
  security: {
    bcryptSaltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS) || 10,
    rateLimit: {
      max: parseInt(process.env.RATE_LIMIT_MAX) || 100,
      windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 60000
    }
  },

  // ==================== 邮件服务配置 ====================
  email: {
    smtp: {
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_EMAIL || '',
        pass: process.env.SMTP_PASSWORD || ''
      }
    },
    from: {
      name: process.env.SMTP_FROM_NAME || 'Your App',
      address: process.env.SMTP_FROM_EMAIL || 'noreply@yourdomain.com'
    }
  },

  // ==================== 文件上传配置 ====================
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024, // 5MB
    uploadPath: process.env.UPLOAD_PATH || './public/uploads',
    allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'application/pdf']
  },

  // ==================== 跨域配置 ====================
  cors: {
    origin: process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(',')
      : ['http://localhost:3000', 'http://localhost:8080']
  },

  // ==================== 日志配置 ====================
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    logFile: process.env.LOG_FILE || './logs/app.log'
  }
};

module.exports = config;
