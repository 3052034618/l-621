// 路由保护组件
// 检查用户登录状态和角色权限，未授权则跳转

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Spin, Alert } from 'antd';
import { useAuth } from '../../context/AuthContext.jsx';

// 路由保护组件
function PrivateRoute({ children, requiredRoles }) {
  const { isAuthenticated, hasRole, loading } = useAuth();
  const location = useLocation();

  // 加载中显示加载状态
  if (loading) {
    return (
      <div className="loading-container">
        <Spin size="large" tip="加载中..." />
      </div>
    );
  }

  // 未登录，跳转到登录页面
  if (!isAuthenticated()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 需要角色验证但用户没有对应角色
  if (requiredRoles && !hasRole(requiredRoles)) {
    return (
      <div className="access-denied">
        <Alert
          message="访问被拒绝"
          description="您没有权限访问此页面"
          type="error"
          showIcon
        />
      </div>
    );
  }

  // 验证通过，渲染子组件
  return children;
}

export default PrivateRoute;
