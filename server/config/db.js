/**
 * 数据库连接配置
 * 功能：建立与 MongoDB 的连接
 */

const mongoose = require('mongoose');

/**
 * 连接 MongoDB 数据库
 * @returns {Promise<void>}
 */
const connectDB = async () => {
  try {
    // 检查 MongoDB 连接 URI 是否配置
    if (!process.env.MONGO_URI) {
      throw new Error('MongoDB 连接 URI 未配置，请在 .env 文件中设置 MONGO_URI');
    }

    // 连接选项
    const options = {
      // 自动重新连接
      autoIndex: true,
      // 连接超时时间 (毫秒)
      connectTimeoutMS: 10000,
      // 心跳检测超时时间
      heartbeatTimeoutMS: 10000,
      // 最大池大小
      maxPoolSize: 10,
      // 服务器选择超时时间
      serverSelectionTimeoutMS: 5000,
      // 套接字超时时间
      socketTimeoutMS: 45000
    };

    // 建立连接
    const conn = await mongoose.connect(process.env.MONGO_URI, options);

    console.log(`✅ MongoDB 连接成功: ${conn.connection.host}`);

    // 监听数据库连接错误
    mongoose.connection.on('error', (err) => {
      console.error(`❌ MongoDB 连接错误: ${err.message}`);
    });

    // 监听数据库断开连接
    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️  MongoDB 连接已断开');
    });

    // 监听数据库重新连接
    mongoose.connection.on('reconnected', () => {
      console.log('🔄 MongoDB 重新连接成功');
    });

  } catch (err) {
    console.error(`❌ MongoDB 连接失败: ${err.message}`);
    // 连接失败时退出进程
    process.exit(1);
  }
};

/**
 * 关闭数据库连接
 * @returns {Promise<void>}
 */
const closeDB = async () => {
  try {
    await mongoose.connection.close();
    console.log('✅ MongoDB 连接已关闭');
  } catch (err) {
    console.error(`❌ 关闭 MongoDB 连接失败: ${err.message}`);
  }
};

module.exports = connectDB;
module.exports.closeDB = closeDB;
