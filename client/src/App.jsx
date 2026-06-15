// 主应用组件
// 负责整体布局和路由配置

import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Layout } from 'antd';
import Header from './components/Layout/Header.jsx';
import PrivateRoute from './components/Layout/PrivateRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';

const { Content, Footer } = Layout;

// 主应用组件
function App() {
  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* 页面头部 */}
      <Header />

      {/* 页面内容区域 */}
      <Content style={{ padding: '24px', marginTop: '0' }}>
        <div style={{ minHeight: 'calc(100vh - 64px - 70px)' }}>
          {/* 路由配置 */}
          <Routes>
            {/* 公开路由 */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/about" element={<AboutPage />} />

            {/* 需要登录的路由 */}
            <Route
              path="/"
              element={
                <PrivateRoute>
                  <HomePage />
                </PrivateRoute>
              }
            />
            <Route
              path="/decks"
              element={
                <PrivateRoute>
                  <HomePage />
                </PrivateRoute>
              }
            />
            <Route
              path="/study"
              element={
                <PrivateRoute>
                  <HomePage />
                </PrivateRoute>
              }
            />
            <Route
              path="/community"
              element={
                <PrivateRoute>
                  <HomePage />
                </PrivateRoute>
              }
            />
            <Route
              path="/stats"
              element={
                <PrivateRoute>
                  <HomePage />
                </PrivateRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <PrivateRoute>
                  <HomePage />
                </PrivateRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <PrivateRoute>
                  <HomePage />
                </PrivateRoute>
              }
            />

            {/* 仅管理员可访问的路由 */}
            <Route
              path="/admin"
              element={
                <PrivateRoute requiredRoles="admin">
                  <HomePage />
                </PrivateRoute>
              }
            />
          </Routes>
        </div>
      </Content>

      {/* 页面底部 */}
      <Footer style={{ textAlign: 'center', background: 'transparent' }}>
        记忆卡片 ©{new Date().getFullYear()} Created with Vite + React + Ant Design
      </Footer>
    </Layout>
  );
}

export default App;
