/**
 * 社区功能控制器
 * 功能：处理社区卡片组列表、搜索、下载、评分评价、收藏等社区相关操作
 */

const asyncHandler = require('express-async-handler');
const Deck = require('../models/Deck');
const Card = require('../models/Card');
const CommunityRating = require('../models/CommunityRating');
const Favorite = require('../models/Favorite');
const { AppError } = require('../middleware/error');

/**
 * @description 获取社区卡片组列表（已审核通过）
 * @route GET /api/community/decks
 * @access 公开
 */
const getCommunityDecks = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 10, sort = '-downloadCount', category, tags } = req.query;

  const query = {
    communityStatus: 'approved',
    isDeleted: false
  };

  if (category) {
    query.category = category;
  }

  if (tags) {
    const tagArray = tags.split(',').map(t => t.trim());
    query.tags = { $in: tagArray };
  }

  const sortOptions = {};
  if (sort === '-downloadCount') {
    sortOptions.downloadCount = -1;
  } else if (sort === '-rating') {
    sortOptions.averageRating = -1;
  } else if (sort === '-createdAt') {
    sortOptions.createdAt = -1;
  } else if (sort === '-favoriteCount') {
    sortOptions.favoriteCount = -1;
  } else {
    sortOptions.downloadCount = -1;
  }

  const skip = (page - 1) * limit;

  const decks = await Deck.find(query)
    .sort(sortOptions)
    .skip(skip)
    .limit(Number(limit))
    .populate('createdBy', 'username avatar')
    .populate('category', 'name')
    .populate('cardCount');

  const total = await Deck.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      decks,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
});

/**
 * @description 搜索社区卡片组
 * @route GET /api/community/search
 * @access 公开
 */
const searchCommunityDecks = asyncHandler(async (req, res, next) => {
  const { keyword, page = 1, limit = 10 } = req.query;

  if (!keyword || keyword.trim() === '') {
    return next(new AppError('请输入搜索关键词', 400));
  }

  const query = {
    communityStatus: 'approved',
    isDeleted: false,
    $or: [
      { name: { $regex: keyword, $options: 'i' } },
      { description: { $regex: keyword, $options: 'i' } },
      { tags: { $regex: keyword, $options: 'i' } }
    ]
  };

  const skip = (page - 1) * limit;

  const decks = await Deck.find(query)
    .sort({ downloadCount: -1, averageRating: -1 })
    .skip(skip)
    .limit(Number(limit))
    .populate('createdBy', 'username avatar')
    .populate('category', 'name')
    .populate('cardCount');

  const total = await Deck.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      decks,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
});

/**
 * @description 下载社区卡片组（复制到用户账户，增加下载数）
 * @route POST /api/community/decks/:id/download
 * @access 私密
 */
const downloadCommunityDeck = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  const sourceDeck = await Deck.findOne({
    _id: id,
    communityStatus: 'approved',
    isDeleted: false
  }).populate('cards');

  if (!sourceDeck) {
    return next(new AppError('卡片组不存在或未通过审核', 404));
  }

  if (sourceDeck.createdBy.toString() === userId) {
    return next(new AppError('不能下载自己创建的卡片组', 400));
  }

  const existingDeck = await Deck.findOne({
    name: sourceDeck.name,
    createdBy: userId,
    isDeleted: false
  });

  if (existingDeck) {
    return next(new AppError('您已拥有同名卡片组，请重命名后重试', 400));
  }

  const session = await Deck.startSession();
  session.startTransaction();

  try {
    const newDeck = await Deck.create([{
      name: sourceDeck.name,
      description: sourceDeck.description,
      coverImage: sourceDeck.coverImage,
      category: sourceDeck.category,
      tags: sourceDeck.tags,
      isPublic: false,
      communityStatus: 'none',
      createdBy: userId
    }], { session });

    const deckId = newDeck[0]._id;

    if (sourceDeck.cards && sourceDeck.cards.length > 0) {
      const cardsToCreate = sourceDeck.cards.map(card => ({
        deck: deckId,
        front: card.front,
        back: card.back,
        hint: card.hint,
        sortOrder: card.sortOrder,
        difficulty: card.difficulty,
        createdBy: userId
      }));

      await Card.create(cardsToCreate, { session });
    }

    await Deck.findByIdAndUpdate(
      id,
      { $inc: { downloadCount: 1 } },
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({
      success: true,
      message: '下载成功',
      data: {
        deckId,
        cardCount: sourceDeck.cards ? sourceDeck.cards.length : 0
      }
    });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    return next(new AppError('下载失败，请稍后重试', 500));
  }
});

/**
 * @description 评分和评价
 * @route POST /api/community/decks/:id/rate
 * @access 私密
 */
const rateCommunityDeck = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { rating, comment } = req.body;
  const userId = req.user.id;

  if (!rating) {
    return next(new AppError('请选择评分', 400));
  }

  if (rating < 1 || rating > 5) {
    return next(new AppError('评分必须在1-5星之间', 400));
  }

  const deck = await Deck.findOne({
    _id: id,
    communityStatus: 'approved',
    isDeleted: false
  });

  if (!deck) {
    return next(new AppError('卡片组不存在或未通过审核', 404));
  }

  let existingRating = await CommunityRating.findOne({
    deck: id,
    user: userId
  });

  if (existingRating) {
    existingRating.rating = rating;
    existingRating.comment = comment || existingRating.comment;
    await existingRating.save();

    res.status(200).json({
      success: true,
      message: '评分更新成功',
      data: existingRating
    });
  } else {
    const newRating = await CommunityRating.create({
      deck: id,
      user: userId,
      rating,
      comment
    });

    res.status(201).json({
      success: true,
      message: '评分成功',
      data: newRating
    });
  }
});

/**
 * @description 获取卡片组的评分列表
 * @route GET /api/community/decks/:id/ratings
 * @access 公开
 */
const getDeckRatings = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { page = 1, limit = 10 } = req.query;

  const deck = await Deck.findOne({
    _id: id,
    communityStatus: 'approved',
    isDeleted: false
  });

  if (!deck) {
    return next(new AppError('卡片组不存在或未通过审核', 404));
  }

  const skip = (page - 1) * limit;

  const ratings = await CommunityRating.find({ deck: id })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit))
    .populate('user', 'username avatar');

  const total = await CommunityRating.countDocuments({ deck: id });

  res.status(200).json({
    success: true,
    data: {
      ratings,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
});

/**
 * @description 收藏/取消收藏
 * @route POST /api/community/decks/:id/favorite
 * @access 私密
 */
const toggleFavorite = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  const deck = await Deck.findOne({
    _id: id,
    communityStatus: 'approved',
    isDeleted: false
  });

  if (!deck) {
    return next(new AppError('卡片组不存在或未通过审核', 404));
  }

  const existingFavorite = await Favorite.findOne({
    user: userId,
    deck: id
  });

  if (existingFavorite) {
    await existingFavorite.remove();

    res.status(200).json({
      success: true,
      message: '取消收藏成功',
      data: { isFavorited: false }
    });
  } else {
    await Favorite.create({
      user: userId,
      deck: id
    });

    res.status(201).json({
      success: true,
      message: '收藏成功',
      data: { isFavorited: true }
    });
  }
});

/**
 * @description 获取用户收藏列表
 * @route GET /api/community/favorites
 * @access 私密
 */
const getMyFavorites = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 10 } = req.query;
  const userId = req.user.id;

  const skip = (page - 1) * limit;

  const favorites = await Favorite.find({ user: userId })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit))
    .populate({
      path: 'deck',
      match: { isDeleted: false, communityStatus: 'approved' },
      populate: [
        { path: 'createdBy', select: 'username avatar' },
        { path: 'category', select: 'name' }
      ]
    });

  const validFavorites = favorites.filter(f => f.deck !== null);

  const total = await Favorite.countDocuments({
    user: userId,
    deck: { $in: await Deck.find({ isDeleted: false, communityStatus: 'approved' }).distinct('_id') }
  });

  res.status(200).json({
    success: true,
    data: {
      favorites: validFavorites,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
});

/**
 * @description 获取社区卡片组详情
 * @route GET /api/community/decks/:id
 * @access 公开
 */
const getCommunityDeckDetail = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const deck = await Deck.findOne({
    _id: id,
    communityStatus: 'approved',
    isDeleted: false
  })
    .populate('createdBy', 'username avatar bio')
    .populate('category', 'name')
    .populate('cardCount');

  if (!deck) {
    return next(new AppError('卡片组不存在或未通过审核', 404));
  }

  let isFavorited = false;
  let userRating = null;

  if (req.user) {
    const favorite = await Favorite.findOne({
      user: req.user.id,
      deck: id
    });
    isFavorited = !!favorite;

    const rating = await CommunityRating.findOne({
      user: req.user.id,
      deck: id
    });
    userRating = rating;
  }

  res.status(200).json({
    success: true,
    data: {
      deck,
      isFavorited,
      userRating
    }
  });
});

module.exports = {
  getCommunityDecks,
  searchCommunityDecks,
  downloadCommunityDeck,
  rateCommunityDeck,
  getDeckRatings,
  toggleFavorite,
  getMyFavorites,
  getCommunityDeckDetail
};
