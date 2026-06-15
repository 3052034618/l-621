/**
 * 卡片管理控制器
 * 功能：处理卡片的增删改查，支持文本、图片、音频内容
 */

const asyncHandler = require('express-async-handler');
const Card = require('../models/Card');
const Deck = require('../models/Deck');
const { AppError } = require('../middleware/error');

/**
 * 校验卡片内容是否有效
 * @param {Object} content - 卡片内容对象
 * @returns {boolean} 是否有效
 */
const validateContent = (content) => {
  if (!content) return false;
  const hasText = content.text && content.text.trim().length > 0;
  const hasImage = content.image && content.image.trim().length > 0;
  const hasAudio = content.audio && content.audio.trim().length > 0;
  return hasText || hasImage || hasAudio;
};

/**
 * 校验文本长度
 * @param {string} text - 文本内容
 * @param {number} maxLength - 最大长度
 * @param {string} fieldName - 字段名称
 * @throws {AppError} 如果文本过长
 */
const validateTextLength = (text, maxLength, fieldName) => {
  if (text && text.length > maxLength) {
    throw new AppError(`${fieldName}不能超过${maxLength}个字符`, 400);
  }
};

/**
 * @description 获取卡片组的卡片列表
 * @route GET /api/cards/deck/:deckId
 * @access 私密
 */
const getCardsByDeck = asyncHandler(async (req, res, next) => {
  const { deckId } = req.params;
  const { page = 1, limit = 20, sortBy = 'sortOrder', sortOrder = 'asc' } = req.query;

  const deck = await Deck.findOne({ _id: deckId, isDeleted: false });
  if (!deck) {
    return next(new AppError('卡片组不存在', 404));
  }

  if (deck.createdBy.toString() !== req.user.id.toString() && !deck.isPublic) {
    return next(new AppError('无权访问该卡片组', 403));
  }

  const sort = {};
  sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

  const skip = (page - 1) * limit;

  const cards = await Card.find({ deck: deckId, isDeleted: false })
    .sort(sort)
    .skip(skip)
    .limit(Number(limit));

  const total = await Card.countDocuments({ deck: deckId, isDeleted: false });

  res.status(200).json({
    success: true,
    data: cards,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / limit)
    }
  });
});

/**
 * @description 获取卡片详情
 * @route GET /api/cards/:id
 * @access 私密
 */
const getCardById = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const card = await Card.findOne({ _id: id, isDeleted: false }).populate('deck', 'name isPublic createdBy');
  if (!card) {
    return next(new AppError('卡片不存在', 404));
  }

  const deck = card.deck;
  if (deck.createdBy.toString() !== req.user.id.toString() && !deck.isPublic) {
    return next(new AppError('无权访问该卡片', 403));
  }

  res.status(200).json({
    success: true,
    data: card
  });
});

/**
 * @description 创建卡片
 * @route POST /api/cards
 * @access 私密
 */
const createCard = asyncHandler(async (req, res, next) => {
  const { deck, front, back, hint, sortOrder, difficulty } = req.body;

  if (!deck) {
    return next(new AppError('请选择卡片组', 400));
  }

  const deckExists = await Deck.findOne({ _id: deck, isDeleted: false });
  if (!deckExists) {
    return next(new AppError('卡片组不存在', 404));
  }

  if (deckExists.createdBy.toString() !== req.user.id.toString()) {
    return next(new AppError('无权向该卡片组添加卡片', 403));
  }

  if (!validateContent(front)) {
    return next(new AppError('卡片正面不能为空（至少需要文本、图片或音频之一）', 400));
  }

  if (!validateContent(back)) {
    return next(new AppError('卡片背面不能为空（至少需要文本、图片或音频之一）', 400));
  }

  try {
    validateTextLength(front.text, 2000, '正面文本');
    validateTextLength(back.text, 2000, '背面文本');
    validateTextLength(hint, 500, '提示信息');
  } catch (err) {
    return next(err);
  }

  const card = await Card.create({
    deck,
    front,
    back,
    hint: hint || undefined,
    sortOrder: sortOrder !== undefined ? sortOrder : 0,
    difficulty: difficulty || 'medium',
    createdBy: req.user.id
  });

  res.status(201).json({
    success: true,
    message: '卡片创建成功',
    data: card
  });
});

/**
 * @description 批量创建卡片
 * @route POST /api/cards/batch
 * @access 私密
 */
const batchCreateCards = asyncHandler(async (req, res, next) => {
  const { deck, cards } = req.body;

  if (!deck) {
    return next(new AppError('请选择卡片组', 400));
  }

  if (!cards || !Array.isArray(cards) || cards.length === 0) {
    return next(new AppError('请提供要创建的卡片列表', 400));
  }

  if (cards.length > 100) {
    return next(new AppError('批量创建最多支持100张卡片', 400));
  }

  const deckExists = await Deck.findOne({ _id: deck, isDeleted: false });
  if (!deckExists) {
    return next(new AppError('卡片组不存在', 404));
  }

  if (deckExists.createdBy.toString() !== req.user.id.toString()) {
    return next(new AppError('无权向该卡片组添加卡片', 403));
  }

  for (let i = 0; i < cards.length; i++) {
    const card = cards[i];
    
    if (!validateContent(card.front)) {
      return next(new AppError(`第${i + 1}张卡片的正面不能为空`, 400));
    }
    
    if (!validateContent(card.back)) {
      return next(new AppError(`第${i + 1}张卡片的背面不能为空`, 400));
    }

    try {
      validateTextLength(card.front?.text, 2000, `第${i + 1}张卡片正面文本`);
      validateTextLength(card.back?.text, 2000, `第${i + 1}张卡片背面文本`);
      validateTextLength(card.hint, 500, `第${i + 1}张卡片提示信息`);
    } catch (err) {
      return next(err);
    }
  }

  const cardsToCreate = cards.map((card, index) => ({
    deck,
    front: card.front,
    back: card.back,
    hint: card.hint || undefined,
    sortOrder: card.sortOrder !== undefined ? card.sortOrder : index,
    difficulty: card.difficulty || 'medium',
    createdBy: req.user.id
  }));

  const createdCards = await Card.create(cardsToCreate);

  res.status(201).json({
    success: true,
    message: `成功创建${createdCards.length}张卡片`,
    data: createdCards
  });
});

/**
 * @description 更新卡片
 * @route PUT /api/cards/:id
 * @access 私密
 */
const updateCard = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { front, back, hint, sortOrder, difficulty } = req.body;

  const card = await Card.findOne({ _id: id, isDeleted: false });
  if (!card) {
    return next(new AppError('卡片不存在', 404));
  }

  if (card.createdBy.toString() !== req.user.id.toString()) {
    return next(new AppError('无权修改该卡片', 403));
  }

  if (front !== undefined) {
    if (!validateContent(front)) {
      return next(new AppError('卡片正面不能为空（至少需要文本、图片或音频之一）', 400));
    }
    try {
      validateTextLength(front.text, 2000, '正面文本');
    } catch (err) {
      return next(err);
    }
    card.front = front;
  }

  if (back !== undefined) {
    if (!validateContent(back)) {
      return next(new AppError('卡片背面不能为空（至少需要文本、图片或音频之一）', 400));
    }
    try {
      validateTextLength(back.text, 2000, '背面文本');
    } catch (err) {
      return next(err);
    }
    card.back = back;
  }

  if (hint !== undefined) {
    try {
      validateTextLength(hint, 500, '提示信息');
    } catch (err) {
      return next(err);
    }
    card.hint = hint;
  }

  if (sortOrder !== undefined) {
    card.sortOrder = sortOrder;
  }

  if (difficulty !== undefined) {
    card.difficulty = difficulty;
  }

  await card.save();

  res.status(200).json({
    success: true,
    message: '卡片更新成功',
    data: card
  });
});

/**
 * @description 删除卡片（软删除）
 * @route DELETE /api/cards/:id
 * @access 私密
 */
const deleteCard = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const card = await Card.findOne({ _id: id, isDeleted: false });
  if (!card) {
    return next(new AppError('卡片不存在', 404));
  }

  if (card.createdBy.toString() !== req.user.id.toString()) {
    return next(new AppError('无权删除该卡片', 403));
  }

  card.isDeleted = true;
  await card.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: '卡片删除成功'
  });
});

module.exports = {
  getCardsByDeck,
  getCardById,
  createCard,
  batchCreateCards,
  updateCard,
  deleteCard
};
