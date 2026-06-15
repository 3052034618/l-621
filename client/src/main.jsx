// 应用入口文件
// 负责挂载 React 应用到 DOM 节点

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { AuthProvider } from './context/AuthContext.jsx';
import App from './App.jsx';
import './styles/index.css';

// 创建根节点并挂载应用
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* 路由配置 */}
    <BrowserRouter>
      {/* Ant Design 中文语言包配置 */}
      <ConfigProvider locale={zhCN}>
        {/* 用户认证上下文 */}
        <AuthProvider>
          <App />
        </AuthProvider>
      </ConfigProvider>
    </BrowserRouter>
  </React.StrictMode>
);
