/**
 * 卡片组管理控制器
 * 功能：处理卡片组的增删改查、发布、学习进度等操作
 */

const asyncHandler = require('express-async-handler');
const Deck = require('../models/Deck');
const Category = require('../models/Category');
const { AppError } = require('../middleware/error');
const { isValidObjectId } = require('../utils/validation');

/**
 * @description 获取我的卡片组列表
 * @route GET /api/decks/mine
 * @access 私密
 */
const getMyDecks = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 10, keyword, category } = req.query;

  const query = {
    createdBy: req.user.id,
    isDeleted: false
  };

  if (keyword) {
    query.$text = { $search: keyword };
  }

  if (category && isValidObjectId(category)) {
    query.category = category;
  }

  const startIndex = (page - 1) * limit;

  const decks = await Deck.find(query)
    .populate('category', 'name color')
    .populate('cardCount')
    .sort({ createdAt: -1 })
    .skip(startIndex)
    .limit(parseInt(limit));

  const total = await Deck.countDocuments(query);

  res.status(200).json({
    success: true,
    count: decks.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / limit),
    data: decks
  });
});

/**
 * @description 获取卡片组详情（包含卡片）
 * @route GET /api/decks/:id
 * @access 私密
 */
const getDeck = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return next(new AppError('无效的卡片组ID', 400));
  }

  const deck = await Deck.findOne({
    _id: id,
    isDeleted: false
  })
    .populate('category', 'name color')
    .populate('cardCount')
    .populate('cards');

  if (!deck) {
    return next(new AppError('卡片组不存在', 404));
  }

  if (deck.createdBy.toString() !== req.user.id && !deck.isPublic) {
    return next(new AppError('您没有权限访问此卡片组', 403));
  }

  res.status(200).json({
    success: true,
    data: deck
  });
});

/**
 * @description 创建卡片组
 * @route POST /api/decks
 * @access 私密
 */
const createDeck = asyncHandler(async (req, res, next) => {
  const { name, description, coverImage, category, tags, isPublic } = req.body;

  if (!name || name.trim() === '') {
    return next(new AppError('请输入卡片组名称', 400));
  }

  if (name.length < 2) {
    return next(new AppError('卡片组名称至少2个字符', 400));
  }

  if (name.length > 100) {
    return next(new AppError('卡片组名称不能超过100个字符', 400));
  }

  if (description && description.length > 500) {
    return next(new AppError('卡片组描述不能超过500个字符', 400));
  }

  if (category && !isValidObjectId(category)) {
    return next(new AppError('无效的分类ID', 400));
  }

  if (category) {
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return next(new AppError('分类不存在', 400));
    }
  }

  if (tags && Array.isArray(tags)) {
    for (const tag of tags) {
      if (tag.length > 20) {
        return next(new AppError('标签不能超过20个字符', 400));
      }
    }
  }

  const deck = await Deck.create({
    name: name.trim(),
    description: description ? description.trim() : undefined,
    coverImage,
    category,
    tags: tags || [],
    isPublic: isPublic || false,
    createdBy: req.user.id
  });

  const populatedDeck = await Deck.findById(deck._id)
    .populate('category', 'name color')
    .populate('cardCount');

  res.status(201).json({
    success: true,
    message: '卡片组创建成功',
    data: populatedDeck
  });
});

/**
 * @description 更新卡片组
 * @route PUT /api/decks/:id
 * @access 私密
 */
const updateDeck = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { name, description, coverImage, category, tags, isPublic } = req.body;

  if (!isValidObjectId(id)) {
    return next(new AppError('无效的卡片组ID', 400));
  }

  const deck = await Deck.findOne({
    _id: id,
    isDeleted: false
  });

  if (!deck) {
    return next(new AppError('卡片组不存在', 404));
  }

  if (deck.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('您没有权限修改此卡片组', 403));
  }

  if (name !== undefined) {
    if (name.trim() === '') {
      return next(new AppError('卡片组名称不能为空', 400));
    }
    if (name.length < 2) {
      return next(new AppError('卡片组名称至少2个字符', 400));
    }
    if (name.length > 100) {
      return next(new AppError('卡片组名称不能超过100个字符', 400));
    }
    deck.name = name.trim();
  }

  if (description !== undefined) {
    if (description.length > 500) {
      return next(new AppError('卡片组描述不能超过500个字符', 400));
    }
    deck.description = description ? description.trim() : undefined;
  }

  if (coverImage !== undefined) deck.coverImage = coverImage;

  if (category !== undefined) {
    if (category && !isValidObjectId(category)) {
      return next(new AppError('无效的分类ID', 400));
    }
    if (category) {
      const categoryExists = await Category.findById(category);
      if (!categoryExists) {
        return next(new AppError('分类不存在', 400));
      }
    }
    deck.category = category;
  }

  if (tags !== undefined) {
    if (!Array.isArray(tags)) {
      return next(new AppError('标签必须是数组格式', 400));
    }
    for (const tag of tags) {
      if (tag.length > 20) {
        return next(new AppError('标签不能超过20个字符', 400));
      }
    }
    deck.tags = tags;
  }

  if (isPublic !== undefined) deck.isPublic = isPublic;

  const updatedDeck = await deck.save();

  const populatedDeck = await Deck.findById(updatedDeck._id)
    .populate('category', 'name color')
    .populate('cardCount');

  res.status(200).json({
    success: true,
    message: '卡片组更新成功',
    data: populatedDeck
  });
});

/**
 * @description 删除卡片组（软删除）
 * @route DELETE /api/decks/:id
 * @access 私密
 */
const deleteDeck = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return next(new AppError('无效的卡片组ID', 400));
  }

  const deck = await Deck.findOne({
    _id: id,
    isDeleted: false
  });

  if (!deck) {
    return next(new AppError('卡片组不存在', 404));
  }

  if (deck.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('您没有权限删除此卡片组', 403));
  }

  deck.isDeleted = true;
  await deck.save();

  res.status(200).json({
    success: true,
    message: '卡片组删除成功'
  });
});

/**
 * @description 发布到社区（状态设为pending）
 * @route POST /api/decks/:id/publish
 * @access 私密
 */
const publishToCommunity = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return next(new AppError('无效的卡片组ID', 400));
  }

  const deck = await Deck.findOne({
    _id: id,
    isDeleted: false
  });

  if (!deck) {
    return next(new AppError('卡片组不存在', 404));
  }

  if (deck.createdBy.toString() !== req.user.id) {
    return next(new AppError('您没有权限发布此卡片组', 403));
  }

  if (deck.communityStatus === 'pending') {
    return next(new AppError('该卡片组正在审核中，请勿重复提交', 400));
  }

  if (deck.communityStatus === 'approved') {
    return next(new AppError('该卡片组已在社区发布', 400));
  }

  if (deck.cardCount === 0) {
    const Card = require('../models/Card');
    const cardCount = await Card.countDocuments({ deck: id, isDeleted: false });
    if (cardCount === 0) {
      return next(new AppError('卡片组不能为空，请先添加卡片', 400));
    }
  }

  deck.communityStatus = 'pending';
  deck.publishedAt = Date.now();
  deck.isPublic = true;
  await deck.save();

  const populatedDeck = await Deck.findById(deck._id)
    .populate('category', 'name color')
    .populate('cardCount');

  res.status(200).json({
    success: true,
    message: '卡片组已提交审核，等待管理员审批',
    data: populatedDeck
  });
});

/**
 * @description 获取学习进度
 * @route GET /api/decks/:id/progress
 * @access 私密
 */
const getStudyProgress = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return next(new AppError('无效的卡片组ID', 400));
  }

  const deck = await Deck.findOne({
    _id: id,
    isDeleted: false
  });

  if (!deck) {
    return next(new AppError('卡片组不存在', 404));
  }

  if (deck.createdBy.toString() !== req.user.id && !deck.isPublic) {
    return next(new AppError('您没有权限访问此卡片组', 403));
  }

  const progress = await deck.getProgress(req.user.id);

  res.status(200).json({
    success: true,
    data: progress
  });
});

module.exports = {
  getMyDecks,
  getDeck,
  createDeck,
  updateDeck,
  deleteDeck,
  publishToCommunity,
  getStudyProgress
};
