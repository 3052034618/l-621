/**
 * 分类管理控制器
 * 功能：处理分类的增删改查操作
 */

const asyncHandler = require('express-async-handler');
const Category = require('../models/Category');
const { AppError } = require('../middleware/error');
const { isValidObjectId } = require('../utils/validation');

/**
 * @description 获取分类列表
 * @route GET /api/categories
 * @access 公开
 */
const getCategories = asyncHandler(async (req, res, next) => {
  const { isActive } = req.query;

  const query = {};
  if (isActive !== undefined) {
    query.isActive = isActive === 'true';
  }

  const categories = await Category.find(query)
    .populate('deckCount')
    .sort({ sortOrder: 1, createdAt: -1 });

  res.status(200).json({
    success: true,
    count: categories.length,
    data: categories
  });
});

/**
 * @description 获取分类详情
 * @route GET /api/categories/:id
 * @access 公开
 */
const getCategory = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return next(new AppError('无效的分类ID', 400));
  }

  const category = await Category.findById(id).populate('deckCount');
  if (!category) {
    return next(new AppError('分类不存在', 404));
  }

  res.status(200).json({
    success: true,
    data: category
  });
});

/**
 * @description 创建分类
 * @route POST /api/categories
 * @access 私密（管理员）
 */
const createCategory = asyncHandler(async (req, res, next) => {
  const { name, description, icon, color, sortOrder, isActive } = req.body;

  if (!name || name.trim() === '') {
    return next(new AppError('请输入分类名称', 400));
  }

  if (name.length < 2) {
    return next(new AppError('分类名称至少2个字符', 400));
  }

  if (name.length > 50) {
    return next(new AppError('分类名称不能超过50个字符', 400));
  }

  if (description && description.length > 200) {
    return next(new AppError('分类描述不能超过200个字符', 400));
  }

  const existingCategory = await Category.findOne({ name: name.trim() });
  if (existingCategory) {
    return next(new AppError('该分类名称已存在', 400));
  }

  const category = await Category.create({
    name: name.trim(),
    description: description ? description.trim() : undefined,
    icon,
    color,
    sortOrder,
    isActive,
    createdBy: req.user.id
  });

  res.status(201).json({
    success: true,
    message: '分类创建成功',
    data: category
  });
});

/**
 * @description 更新分类
 * @route PUT /api/categories/:id
 * @access 私密（管理员）
 */
const updateCategory = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { name, description, icon, color, sortOrder, isActive } = req.body;

  if (!isValidObjectId(id)) {
    return next(new AppError('无效的分类ID', 400));
  }

  const category = await Category.findById(id);
  if (!category) {
    return next(new AppError('分类不存在', 404));
  }

  if (name !== undefined) {
    if (name.trim() === '') {
      return next(new AppError('分类名称不能为空', 400));
    }
    if (name.length < 2) {
      return next(new AppError('分类名称至少2个字符', 400));
    }
    if (name.length > 50) {
      return next(new AppError('分类名称不能超过50个字符', 400));
    }

    const existingCategory = await Category.findOne({
      name: name.trim(),
      _id: { $ne: id }
    });
    if (existingCategory) {
      return next(new AppError('该分类名称已存在', 400));
    }
    category.name = name.trim();
  }

  if (description !== undefined) {
    if (description.length > 200) {
      return next(new AppError('分类描述不能超过200个字符', 400));
    }
    category.description = description ? description.trim() : undefined;
  }

  if (icon !== undefined) category.icon = icon;
  if (color !== undefined) category.color = color;
  if (sortOrder !== undefined) category.sortOrder = sortOrder;
  if (isActive !== undefined) category.isActive = isActive;

  const updatedCategory = await category.save();

  res.status(200).json({
    success: true,
    message: '分类更新成功',
    data: updatedCategory
  });
});

/**
 * @description 删除分类
 * @route DELETE /api/categories/:id
 * @access 私密（管理员）
 */
const deleteCategory = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return next(new AppError('无效的分类ID', 400));
  }

  const category = await Category.findById(id);
  if (!category) {
    return next(new AppError('分类不存在', 404));
  }

  const Deck = require('../models/Deck');
  const deckCount = await Deck.countDocuments({ category: id, isDeleted: false });
  if (deckCount > 0) {
    return next(new AppError('该分类下存在卡片组，无法删除', 400));
  }

  await Category.findByIdAndDelete(id);

  res.status(200).json({
    success: true,
    message: '分类删除成功'
  });
});

module.exports = {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory
};
