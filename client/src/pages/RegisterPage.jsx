// 注册页面组件
// 提供用户注册功能，包含表单验证和页面跳转

import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, message } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, UserAddOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

// 注册页面组件
function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const navigate = useNavigate();

  // 表单提交处理
  const onFinish = async (values) => {
    setLoading(true);
    try {
      // 模拟注册请求
      await new Promise(resolve => setTimeout(resolve, 1000));

      message.success('注册成功！请登录');
      navigate('/login');
    } catch (error) {
      message.error('注册失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  // 表单提交失败处理
  const onFinishFailed = (errorInfo) => {
    console.log('表单验证失败:', errorInfo);
  };

  // 验证两次输入的密码是否一致
  const validateConfirmPassword = ({ getFieldValue }) => ({
    validator(_, value) {
      if (!value || getFieldValue('password') === value) {
        return Promise.resolve();
      }
      return Promise.reject(new Error('两次输入的密码不一致'));
    }
  });

  return (
    <div className="auth-page">
      <div className="auth-container">
        <Card className="auth-card" variant="outlined">
          <div className="auth-header">
            <Title level={2} className="auth-title">
              <UserAddOutlined /> 用户注册
            </Title>
            <Text type="secondary">创建新账号，开始您的学习之旅</Text>
          </div>

          <Form
            form={form}
            name="register_form"
            onFinish={onFinish}
            onFinishFailed={onFinishFailed}
            size="large"
          >
            <Form.Item
              name="username"
              rules={[
                { required: true, message: '请输入用户名' },
                { min: 3, message: '用户名至少3个字符' },
                { max: 20, message: '用户名最多20个字符' },
                { pattern: /^[a-zA-Z0-9_]+$/, message: '用户名只能包含字母、数字和下划线' }
              ]}
            >
              <Input
                prefix={<UserOutlined className="input-icon" />}
                placeholder="请输入用户名"
                autoComplete="username"
              />
            </Form.Item>

            <Form.Item
              name="email"
              rules={[
                { required: true, message: '请输入邮箱地址' },
                { type: 'email', message: '请输入有效的邮箱地址' }
              ]}
            >
              <Input
                prefix={<MailOutlined className="input-icon" />}
                placeholder="请输入邮箱地址"
                autoComplete="email"
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[
                { required: true, message: '请输入密码' },
                { min: 6, message: '密码至少6个字符' },
                { max: 20, message: '密码最多20个字符' }
              ]}
              hasFeedback
            >
              <Input.Password
                prefix={<LockOutlined className="input-icon" />}
                placeholder="请输入密码"
                autoComplete="new-password"
              />
            </Form.Item>

            <Form.Item
              name="confirmPassword"
              dependencies={['password']}
              hasFeedback
              rules={[
                { required: true, message: '请确认密码' },
                validateConfirmPassword
              ]}
            >
              <Input.Password
                prefix={<LockOutlined className="input-icon" />}
                placeholder="请再次输入密码"
                autoComplete="new-password"
              />
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                block
                className="auth-button"
              >
                注 册
              </Button>
            </Form.Item>
          </Form>

          <div className="auth-footer">
            <Text type="secondary">
              已有账号？
              <Link to="/login" className="auth-link">
                立即登录
              </Link>
            </Text>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default RegisterPage;
