// HTTP 请求工具
// 基于 axios 封装的请求工具，支持自动 token 注入、错误处理

import axios from 'axios';
import { message } from 'antd';

// localStorage 存储键名（与 AuthContext 保持一致）
const TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';

// 创建 axios 实例
const request = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 请求拦截器 - 自动添加 token 到请求头
request.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器 - 统一处理响应和错误
request.interceptors.response.use(
  (response) => {
    // 直接返回响应数据
    return response.data;
  },
  (error) => {
    const { response } = error;

    if (response) {
      const { status, data } = response;

      switch (status) {
        case 401:
          // 未授权，清除认证信息并跳转到登录页
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(USER_KEY);
          message.error('登录已过期，请重新登录');
          // 可以在这里添加路由跳转逻辑
          break;
        case 403:
          message.error('没有权限访问该资源');
          break;
        case 404:
          message.error('请求的资源不存在');
          break;
        case 500:
          message.error('服务器内部错误');
          break;
        default:
          // 显示后端返回的错误信息
          message.error(data?.message || `请求失败 (${status})`);
      }
    } else if (error.request) {
      // 请求已发出但没有收到响应
      message.error('网络连接失败，请检查网络');
    } else {
      // 请求配置出错
      message.error('请求配置错误');
    }

    // 返回格式化后的错误信息
    const errorMessage = response?.data?.message || error.message || '请求失败';
    return Promise.reject(new Error(errorMessage));
  }
);

export default request;
