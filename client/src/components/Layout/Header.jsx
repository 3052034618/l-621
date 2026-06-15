// 页面头部组件
// 包含Logo、导航菜单、用户头像和下拉菜单

import React, { useState } from 'react';
import { Layout, Menu, Avatar, Dropdown, Typography, Space } from 'antd';
import {
  HomeOutlined,
  FolderOpenOutlined,
  BookOutlined,
  TeamOutlined,
  BarChartOutlined,
  SettingOutlined,
  UserOutlined,
  LogoutOutlined,
  UserSwitchOutlined
} from '@ant-design/icons';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

const { Header: AntHeader } = Layout;
const { Text } = Typography;

// 页面头部组件
function Header() {
  const { user, logout, hasRole, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // 获取当前选中的菜单项
  const getSelectedKey = () => {
    const path = location.pathname;
    if (path === '/') return '1';
    if (path.startsWith('/decks')) return '2';
    if (path.startsWith('/study')) return '3';
    if (path.startsWith('/community')) return '4';
    if (path.startsWith('/stats')) return '5';
    if (path.startsWith('/admin')) return '6';
    return '1';
  };

  // 处理用户退出登录
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // 导航菜单项
  const menuItems = [
    { key: '1', icon: <HomeOutlined />, label: <Link to="/">首页</Link> },
    { key: '2', icon: <FolderOpenOutlined />, label: <Link to="/decks">我的卡片</Link> },
    { key: '3', icon: <BookOutlined />, label: <Link to="/study">学习</Link> },
    { key: '4', icon: <TeamOutlined />, label: <Link to="/community">社区</Link> },
    { key: '5', icon: <BarChartOutlined />, label: <Link to="/stats">统计</Link> },
    ...(hasRole('admin') ? [
      { key: '6', icon: <SettingOutlined />, label: <Link to="/admin">管理</Link> }
    ] : [])
  ];

  // 用户下拉菜单项
  const userMenuItems = [
    {
      key: '1',
      icon: <UserOutlined />,
      label: '个人中心',
      onClick: () => navigate('/profile')
    },
    {
      key: '2',
      icon: <UserSwitchOutlined />,
      label: '账户设置',
      onClick: () => navigate('/settings')
    },
    { type: 'divider' },
    {
      key: '3',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout,
      danger: true
    }
  ];

  return (
    <AntHeader className="app-header">
      <div className="header-content">
        {/* Logo和应用名称 */}
        <div className="logo-section">
          <Link to="/" className="logo-link">
            <div className="logo-icon">
              <BookOutlined />
            </div>
            <Text className="app-name">记忆卡片</Text>
          </Link>
        </div>

        {/* 导航菜单 */}
        {isAuthenticated() && (
          <Menu
            theme="dark"
            mode="horizontal"
            selectedKeys={[getSelectedKey()]}
            items={menuItems}
            className="nav-menu"
          />
        )}

        {/* 用户头像和下拉菜单 */}
        <div className="user-section">
          {isAuthenticated() ? (
            <Dropdown
              menu={{ items: userMenuItems }}
              placement="bottomRight"
              trigger={['click']}
            >
              <div className="user-info">
                <Space>
                  <Avatar src={user?.avatar} icon={<UserOutlined />} className="user-avatar" />
                  <Text className="username">{user?.username}</Text>
                  {hasRole('admin') && (
                    <span className="admin-tag">管理员</span>
                  )}
                </Space>
              </div>
            </Dropdown>
          ) : (
            <Space>
              <Link to="/login" className="header-link">登录</Link>
              <Link to="/register" className="header-link register-link">注册</Link>
            </Space>
          )}
        </div>
      </div>
    </AntHeader>
  );
}

export default Header;
