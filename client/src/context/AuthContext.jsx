// 认证上下文
// 管理用户登录状态、用户信息及认证相关操作

import React, { createContext, useContext, useState, useEffect } from 'react';
import { message } from 'antd';
import { login as apiLogin, register as apiRegister, logout as apiLogout, getCurrentUser } from '../services/api.js';

// 创建认证上下文
const AuthContext = createContext(null);

// localStorage 存储键名
const TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';

// 认证上下文提供者组件
export function AuthProvider({ children }) {
  // 用户登录状态
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  // 用户信息
  const [user, setUser] = useState(null);
  // 加载状态
  const [loading, setLoading] = useState(true);

  // 初始化时从 localStorage 恢复认证状态
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem(TOKEN_KEY);
      const storedUser = localStorage.getItem(USER_KEY);

      if (token) {
        try {
          // 验证 token 有效性并获取最新用户信息
          const userData = await getCurrentUser();
          setUser(userData);
          setIsAuthenticated(true);
        } catch (error) {
          // token 无效，清除本地存储
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(USER_KEY);
          setUser(null);
          setIsAuthenticated(false);
        }
      } else if (storedUser) {
        // 有用户信息但无 token，清除用户信息
        localStorage.removeItem(USER_KEY);
      }

      setLoading(false);
    };

    initAuth();
  }, []);

  // 登录方法
  const login = async (credentials) => {
    try {
      const response = await apiLogin(credentials);
      const { token, user: userData } = response;

      // 保存到 localStorage
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(userData));

      // 更新状态
      setUser(userData);
      setIsAuthenticated(true);

      message.success('登录成功');
      return response;
    } catch (error) {
      message.error(error.message || '登录失败');
      throw error;
    }
  };

  // 注册方法
  const register = async (userData) => {
    try {
      const response = await apiRegister(userData);
      const { token, user: newUser } = response;

      // 保存到 localStorage
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(newUser));

      // 更新状态
      setUser(newUser);
      setIsAuthenticated(true);

      message.success('注册成功');
      return response;
    } catch (error) {
      message.error(error.message || '注册失败');
      throw error;
    }
  };

  // 登出方法
  const logout = async () => {
    try {
      await apiLogout();
    } catch (error) {
      // 即使登出接口失败，也要清除本地状态
      console.error('登出接口调用失败:', error);
    } finally {
      // 清除 localStorage
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);

      // 更新状态
      setUser(null);
      setIsAuthenticated(false);

      message.success('已退出登录');
    }
  };

  // 获取当前 token
  const getToken = () => {
    return localStorage.getItem(TOKEN_KEY);
  };

  // 更新用户信息
  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem(USER_KEY, JSON.stringify(userData));
  };

  // 上下文值
  const contextValue = {
    isAuthenticated,
    user,
    loading,
    login,
    register,
    logout,
    getToken,
    updateUser
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

// 自定义 Hook，方便组件使用认证上下文
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth 必须在 AuthProvider 内部使用');
  }
  return context;
}

// 导出 token 获取函数，供非组件环境使用（如 request.js）
export const getAuthToken = () => {
  return localStorage.getItem(TOKEN_KEY);
};

// 导出清除认证信息函数，供 401 错误时使用
export const clearAuth = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

export default AuthContext;
