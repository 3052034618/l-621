// 登录页面组件
// 提供用户名密码登录功能，包含表单验证和页面跳转

import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, message, Checkbox } from 'antd';
import { UserOutlined, LockOutlined, LoginOutlined } from '@ant-design/icons';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const { Title, Text } = Typography;

// 登录页面组件
function LoginPage() {
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // 获取登录成功后要跳转的路径
  const from = location.state?.from?.pathname || '/';

  // 表单提交处理
  const onFinish = async (values) => {
    setLoading(true);
    try {
      // 模拟登录请求
      await new Promise(resolve => setTimeout(resolve, 1000));

      // 模拟用户数据
      const userData = {
        id: 1,
        username: values.username,
        email: `${values.username}@example.com`,
        role: values.username === 'admin' ? 'admin' : 'user',
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${values.username}`
      };

      const token = 'mock-jwt-token-' + Date.now();

      // 调用登录方法
      login(userData, token);

      message.success('登录成功！');
      navigate(from, { replace: true });
    } catch (error) {
      message.error('登录失败，请检查用户名和密码');
    } finally {
      setLoading(false);
    }
  };

  // 表单提交失败处理
  const onFinishFailed = (errorInfo) => {
    console.log('表单验证失败:', errorInfo);
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <Card className="auth-card" variant="outlined">
          <div className="auth-header">
            <Title level={2} className="auth-title">
              <LoginOutlined /> 用户登录
            </Title>
            <Text type="secondary">欢迎回来，请登录您的账号</Text>
          </div>

          <Form
            name="login_form"
            initialValues={{ remember: true }}
            onFinish={onFinish}
            onFinishFailed={onFinishFailed}
            size="large"
          >
            <Form.Item
              name="username"
              rules={[
                { required: true, message: '请输入用户名' },
                { min: 3, message: '用户名至少3个字符' },
                { max: 20, message: '用户名最多20个字符' }
              ]}
            >
              <Input
                prefix={<UserOutlined className="input-icon" />}
                placeholder="请输入用户名"
                autoComplete="username"
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[
                { required: true, message: '请输入密码' },
                { min: 6, message: '密码至少6个字符' }
              ]}
            >
              <Input.Password
                prefix={<LockOutlined className="input-icon" />}
                placeholder="请输入密码"
                autoComplete="current-password"
              />
            </Form.Item>

            <Form.Item name="remember" valuePropName="checked">
              <Checkbox>记住我</Checkbox>
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                block
                className="auth-button"
              >
                登 录
              </Button>
            </Form.Item>
          </Form>

          <div className="auth-footer">
            <Text type="secondary">
              还没有账号？
              <Link to="/register" className="auth-link">
                立即注册
              </Link>
            </Text>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default LoginPage;
