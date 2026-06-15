// API 接口定义
// 统一管理所有 API 请求

import request from '../utils/request.js';

// ============================================================
// 认证 API
// ============================================================

// 登录
export const login = (data) => {
  return request({
    url: '/auth/login',
    method: 'post',
    data
  });
};

// 注册
export const register = (data) => {
  return request({
    url: '/auth/register',
    method: 'post',
    data
  });
};

// 登出
export const logout = () => {
  return request({
    url: '/auth/logout',
    method: 'post'
  });
};

// 获取当前用户信息
export const getCurrentUser = () => {
  return request({
    url: '/auth/me',
    method: 'get'
  });
};

// ============================================================
// 分类 API
// ============================================================

// 获取分类列表
export const getCategories = (params) => {
  return request({
    url: '/categories',
    method: 'get',
    params
  });
};

// 创建分类
export const createCategory = (data) => {
  return request({
    url: '/categories',
    method: 'post',
    data
  });
};

// 更新分类
export const updateCategory = (id, data) => {
  return request({
    url: `/categories/${id}`,
    method: 'put',
    data
  });
};

// 删除分类
export const deleteCategory = (id) => {
  return request({
    url: `/categories/${id}`,
    method: 'delete'
  });
};

// ============================================================
// 卡片组 API
// ============================================================

// 获取我的卡片组列表
export const getMyDecks = (params) => {
  return request({
    url: '/decks/my',
    method: 'get',
    params
  });
};

// 获取卡片组详情
export const getDeck = (id) => {
  return request({
    url: `/decks/${id}`,
    method: 'get'
  });
};

// 创建卡片组
export const createDeck = (data) => {
  return request({
    url: '/decks',
    method: 'post',
    data
  });
};

// 更新卡片组
export const updateDeck = (id, data) => {
  return request({
    url: `/decks/${id}`,
    method: 'put',
    data
  });
};

// 删除卡片组
export const deleteDeck = (id) => {
  return request({
    url: `/decks/${id}`,
    method: 'delete'
  });
};

// 发布卡片组
export const publishDeck = (id) => {
  return request({
    url: `/decks/${id}/publish`,
    method: 'post'
  });
};

// 获取卡片组学习进度
export const getDeckProgress = (id) => {
  return request({
    url: `/decks/${id}/progress`,
    method: 'get'
  });
};

// ============================================================
// 卡片 API
// ============================================================

// 获取卡片组的所有卡片
export const getCardsByDeck = (deckId, params) => {
  return request({
    url: `/decks/${deckId}/cards`,
    method: 'get',
    params
  });
};

// 获取卡片详情
export const getCard = (id) => {
  return request({
    url: `/cards/${id}`,
    method: 'get'
  });
};

// 创建卡片
export const createCard = (data) => {
  return request({
    url: '/cards',
    method: 'post',
    data
  });
};

// 批量创建卡片
export const batchCreateCards = (deckId, data) => {
  return request({
    url: `/decks/${deckId}/cards/batch`,
    method: 'post',
    data
  });
};

// 更新卡片
export const updateCard = (id, data) => {
  return request({
    url: `/cards/${id}`,
    method: 'put',
    data
  });
};

// 删除卡片
export const deleteCard = (id) => {
  return request({
    url: `/cards/${id}`,
    method: 'delete'
  });
};

// ============================================================
// 学习 API
// ============================================================

// 获取待复习卡片
export const getReviewCards = (deckId, params) => {
  return request({
    url: `/study/review/${deckId}`,
    method: 'get',
    params
  });
};

// 创建学习会话
export const createSession = (deckId, data) => {
  return request({
    url: `/study/sessions/${deckId}`,
    method: 'post',
    data
  });
};

// 提交复习结果
export const submitReview = (sessionId, data) => {
  return request({
    url: `/study/sessions/${sessionId}/review`,
    method: 'post',
    data
  });
};

// 结束学习会话
export const endSession = (sessionId) => {
  return request({
    url: `/study/sessions/${sessionId}/end`,
    method: 'post'
  });
};

// 获取当前活跃的学习会话
export const getActiveSession = (deckId) => {
  return request({
    url: `/study/sessions/${deckId}/active`,
    method: 'get'
  });
};

// 获取学习统计
export const getStudyStats = (params) => {
  return request({
    url: '/study/stats',
    method: 'get',
    params
  });
};

// ============================================================
// 社区 API
// ============================================================

// 获取社区卡片组列表
export const getCommunityDecks = (params) => {
  return request({
    url: '/community/decks',
    method: 'get',
    params
  });
};

// 搜索社区卡片组
export const searchCommunityDecks = (params) => {
  return request({
    url: '/community/decks/search',
    method: 'get',
    params
  });
};

// 获取社区卡片组详情
export const getCommunityDeck = (id) => {
  return request({
    url: `/community/decks/${id}`,
    method: 'get'
  });
};

// 下载卡片组
export const downloadDeck = (id) => {
  return request({
    url: `/community/decks/${id}/download`,
    method: 'post'
  });
};

// 评分卡片组
export const rateDeck = (id, data) => {
  return request({
    url: `/community/decks/${id}/rate`,
    method: 'post',
    data
  });
};

// 获取卡片组评分列表
export const getDeckRatings = (id, params) => {
  return request({
    url: `/community/decks/${id}/ratings`,
    method: 'get',
    params
  });
};

// 切换收藏状态
export const toggleFavorite = (id) => {
  return request({
    url: `/community/decks/${id}/favorite`,
    method: 'post'
  });
};

// 获取我的收藏列表
export const getMyFavorites = (params) => {
  return request({
    url: '/community/favorites',
    method: 'get',
    params
  });
};

// ============================================================
// 统计 API
// ============================================================

// 获取概览统计
export const getOverviewStats = () => {
  return request({
    url: '/stats/overview',
    method: 'get'
  });
};

// 获取掌握度趋势
export const getMasteryTrend = (params) => {
  return request({
    url: '/stats/mastery-trend',
    method: 'get',
    params
  });
};

// 获取学习报告
export const getStudyReport = (params) => {
  return request({
    url: '/stats/report',
    method: 'get',
    params
  });
};

// 生成 PDF 报告
export const generatePDFReport = (params) => {
  return request({
    url: '/stats/report/pdf',
    method: 'get',
    params,
    responseType: 'blob'
  });
};

// 导出学习数据
export const exportLearningData = (params) => {
  return request({
    url: '/stats/export',
    method: 'get',
    params,
    responseType: 'blob'
  });
};

// 获取复习到期统计
export const getReviewDueStats = () => {
  return request({
    url: '/stats/review-due',
    method: 'get'
  });
};

// 获取今日待复习卡片数量
export const getTodayReviewCount = () => {
  return request({
    url: '/study/today-review-count',
    method: 'get'
  });
};

// 获取最近学习记录
export const getRecentRecords = (params) => {
  return request({
    url: '/study/recent-records',
    method: 'get',
    params
  });
};

// ============================================================
// 管理员 API
// ============================================================

// 获取待审核卡片组列表
export const getPendingDecks = (params) => {
  return request({
    url: '/admin/decks/pending',
    method: 'get',
    params
  });
};

// 审核通过卡片组
export const approveDeck = (id) => {
  return request({
    url: `/admin/decks/${id}/approve`,
    method: 'post'
  });
};

// 审核拒绝卡片组
export const rejectDeck = (id, data) => {
  return request({
    url: `/admin/decks/${id}/reject`,
    method: 'post',
    data
  });
};

// 获取活动统计
export const getActivityStats = (params) => {
  return request({
    url: '/admin/activity',
    method: 'get',
    params
  });
};

// 获取用户列表
export const getUsers = (params) => {
  return request({
    url: '/admin/users',
    method: 'get',
    params
  });
};

// 禁用用户
export const disableUser = (id) => {
  return request({
    url: `/admin/users/${id}/disable`,
    method: 'post'
  });
};

// 启用用户
export const enableUser = (id) => {
  return request({
    url: `/admin/users/${id}/enable`,
    method: 'post'
  });
};

// 获取平台统计
export const getPlatformStats = () => {
  return request({
    url: '/admin/platform-stats',
    method: 'get'
  });
};
