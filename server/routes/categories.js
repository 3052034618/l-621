/**
 * 分类路由
 * 功能：定义分类管理相关的 API 路由
 */

const express = require('express');
const {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory
} = require('../controllers/categoryController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

const router = express.Router();

/**
 * @route GET /api/categories
 * @description 获取分类列表
 * @access 公开
 */
router.get('/', getCategories);

/**
 * @route GET /api/categories/:id
 * @description 获取分类详情
 * @access 公开
 */
router.get('/:id', getCategory);

/**
 * @route POST /api/categories
 * @description 创建分类
 * @access 私密（管理员）
 */
router.post('/', protect, authorize('admin'), createCategory);

/**
 * @route PUT /api/categories/:id
 * @description 更新分类
 * @access 私密（管理员）
 */
router.put('/:id', protect, authorize('admin'), updateCategory);

/**
 * @route DELETE /api/categories/:id
 * @description 删除分类
 * @access 私密（管理员）
 */
router.delete('/:id', protect, authorize('admin'), deleteCategory);

module.exports = router;
