/**
 * 服务器入口文件
 * 功能：初始化 Express 应用、连接数据库、注册中间件和路由、启动服务
 */

// 加载环境变量配置
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const path = require('path');
const fs = require('fs');

// 导入自定义模块
const connectDB = require('./config/db');
const errorHandler = require('./middleware/error');
const { notFound } = require('./middleware/notFound');
const config = require('./config/config');

// 导入模型
const User = require('./models/User');

// 导入路由
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const categoryRoutes = require('./routes/categories');
const deckRoutes = require('./routes/decks');
const cardRoutes = require('./routes/cards');
const studyRoutes = require('./routes/study');
const communityRoutes = require('./routes/community');
const statsRoutes = require('./routes/stats');
const adminRoutes = require('./routes/admin');

// 初始化 Express 应用
const app = express();

// 连接 MongoDB 数据库
connectDB();

// ==================== 安全中间件 ====================
// Helmet 设置各种 HTTP 头以保护应用安全
app.use(helmet());

// CORS 跨域配置
const corsOptions = {
  origin: config.cors.origin,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};
app.use(cors(corsOptions));

// ==================== 请求限流 ====================
// 限制 API 请求频率，防止暴力攻击
const limiter = rateLimit({
  windowMs: config.security.rateLimit.windowMs,
  max: config.security.rateLimit.max,
  message: '请求过于频繁，请稍后再试'
});
app.use('/api', limiter);

// ==================== 请求解析中间件 ====================
// 解析 JSON 请求体
app.use(express.json({ limit: '10mb' }));
// 解析 URL 编码请求体
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
// 解析 Cookie
app.use(cookieParser());

// ==================== 日志中间件 ====================
// HTTP 请求日志
if (config.server.isDevelopment) {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// ==================== 静态文件服务 ====================
// 确保上传目录存在
const uploadDir = config.upload.uploadPath;
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// 确保公共目录存在
const publicDir = path.join(__dirname, 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// 提供上传文件的访问
app.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads')));

// ==================== API 路由 ====================
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/decks', deckRoutes);
app.use('/api/cards', cardRoutes);
app.use('/api/study', studyRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/admin', adminRoutes);

// ==================== 健康检查 ====================
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: '服务器运行正常',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// ==================== 404 处理 ====================
app.use('*', notFound);

// ==================== 全局错误处理 ====================
app.use(errorHandler);

// ==================== 初始化默认管理员账户 ====================
const initDefaultAdmin = async () => {
  try {
    const adminEmail = process.env.DEFAULT_ADMIN_EMAIL || 'admin@example.com';
    const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'admin123456';
    const adminUsername = process.env.DEFAULT_ADMIN_USERNAME || 'admin';

    const existingAdmin = await User.findOne({
      $or: [{ email: adminEmail }, { username: adminUsername }]
    });

    if (!existingAdmin) {
      const admin = await User.create({
        username: adminUsername,
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
        isVerified: true,
        isActive: true
      });

      console.log(`
      ============================================
      ✅ 默认管理员账户已创建
      📧 邮箱: ${adminEmail}
      👤 用户名: ${adminUsername}
      🔑 密码: ${adminPassword}
      ⚠️  请立即修改默认密码！
      ============================================
      `);
    } else {
      console.log('✅ 默认管理员账户已存在，跳过创建');
    }
  } catch (err) {
    console.error('❌ 初始化默认管理员账户失败:', err.message);
  }
};

// ==================== 启动服务器 ====================
const PORT = config.server.port;
const server = app.listen(PORT, () => {
  console.log(`
  ============================================
  🚀 服务器已启动
  📍 运行环境: ${config.server.nodeEnv}
  🌐 访问地址: http://localhost:${PORT}
  📡 API 前缀: http://localhost:${PORT}/api
  ============================================
  `);

  // 初始化默认管理员账户
  initDefaultAdmin();
});

// ==================== 未处理的 Promise 异常 ====================
process.on('unhandledRejection', (err, promise) => {
  console.error(`❌ 未处理的 Promise 异常: ${err.message}`);
  console.error(err.stack);
  // 关闭服务器并退出进程
  server.close(() => process.exit(1));
});

// ==================== 捕获 SIGINT 信号 ====================
process.on('SIGINT', () => {
  console.log('\n👋 收到 SIGINT 信号，正在关闭服务器...');
  server.close(() => {
    console.log('✅ 服务器已关闭');
    process.exit(0);
  });
});

module.exports = app;
