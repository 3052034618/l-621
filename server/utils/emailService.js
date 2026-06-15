/**
 * 邮件服务
 * 功能：基于 Nodemailer 发送邮件
 */

const nodemailer = require('nodemailer');
const config = require('../config/config');

/**
 * 创建邮件传输器
 * @returns {Object} Nodemailer 传输器
 */
const createTransporter = () => {
  return nodemailer.createTransport({
    host: config.email.smtp.host,
    port: config.email.smtp.port,
    secure: config.email.smtp.secure,
    auth: {
      user: config.email.smtp.auth.user,
      pass: config.email.smtp.auth.pass
    },
    // 开发环境忽略 TLS 验证
    tls: {
      rejectUnauthorized: !config.server.isDevelopment
    }
  });
};

/**
 * 发送邮件
 * @param {Object} options - 邮件选项
 * @param {string} options.to - 收件人
 * @param {string} options.subject - 主题
 * @param {string} options.text - 纯文本内容
 * @param {string} options.html - HTML 内容
 * @returns {Promise<Object>} 发送结果
 */
const sendEmail = async (options) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `${config.email.from.name} <${config.email.from.address}>`,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html
    };

    const info = await transporter.sendMail(mailOptions);

    if (config.server.isDevelopment) {
      console.log(`📧 邮件已发送: ${info.messageId}`);
      console.log(`📧 预览 URL: ${nodemailer.getTestMessageUrl(info)}`);
    }

    return info;
  } catch (err) {
    console.error('❌ 发送邮件失败:', err);
    throw err;
  }
};

/**
 * 发送欢迎邮件
 * @param {Object} user - 用户信息
 * @returns {Promise<Object>} 发送结果
 */
const sendWelcomeEmail = async (user) => {
  return sendEmail({
    to: user.email,
    subject: '欢迎注册',
    text: `您好 ${user.username}，\n\n欢迎注册我们的应用！\n\n祝您使用愉快！`,
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>欢迎注册</h2>
        <p>您好 <strong>${user.username}</strong>，</p>
        <p>欢迎注册我们的应用！</p>
        <p>祝您使用愉快！</p>
      </div>
    `
  });
};

/**
 * 发送密码重置邮件
 * @param {string} email - 收件人邮箱
 * @param {string} resetUrl - 重置链接
 * @returns {Promise<Object>} 发送结果
 */
const sendPasswordResetEmail = async (email, resetUrl) => {
  return sendEmail({
    to: email,
    subject: '密码重置请求',
    text: `请点击以下链接重置您的密码: ${resetUrl}\n该链接10分钟内有效。`,
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>密码重置</h2>
        <p>请点击以下链接重置您的密码：</p>
        <a href="${resetUrl}" style="display: inline-block; padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px;">
          重置密码
        </a>
        <p>该链接10分钟内有效。</p>
      </div>
    `
  });
};

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendPasswordResetEmail
};
