/**
 * 学习功能控制器
 * 功能：处理学习会话、复习结果提交、间隔重复算法应用
 */

const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const Card = require('../models/Card');
const Deck = require('../models/Deck');
const ReviewRecord = require('../models/ReviewRecord');
const StudySession = require('../models/StudySession');
const { AppError } = require('../middleware/error');

/**
 * @description 获取今日待复习卡片列表
 * @route GET /api/study/review-cards
 * @access 私密
 */
const getReviewCards = asyncHandler(async (req, res, next) => {
  const { deckId, limit = 20 } = req.query;

  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const matchQuery = {
    user: req.user.id,
    $or: [
      { nextReviewAt: { $lte: now } },
      { nextReviewAt: null }
    ]
  };

  if (deckId) {
    const deck = await Deck.findOne({ _id: deckId, isDeleted: false });
    if (!deck) {
      return next(new AppError('卡片组不存在', 404));
    }
    if (deck.createdBy.toString() !== req.user.id.toString() && !deck.isPublic) {
      return next(new AppError('无权访问该卡片组', 403));
    }
    matchQuery.deck = deckId;
  }

  const reviewRecords = await ReviewRecord.find(matchQuery)
    .populate({
      path: 'card',
      match: { isDeleted: false },
      populate: {
        path: 'deck',
        select: 'name'
      }
    })
    .sort({ nextReviewAt: 1, masteryLevel: 1 })
    .limit(Number(limit));

  const cards = reviewRecords
    .filter(record => record.card)
    .map(record => ({
      ...record.card.toObject(),
      reviewRecord: {
        _id: record._id,
        masteryLevel: record.masteryLevel,
        reviewCount: record.reviewCount,
        nextReviewAt: record.nextReviewAt,
        intervalDays: record.intervalDays,
        easeFactor: record.easeFactor,
        consecutiveCorrect: record.consecutiveCorrect,
        lastReviewResult: record.lastReviewResult,
        lastReviewedAt: record.lastReviewedAt
      }
    }));

  const totalCount = await ReviewRecord.countDocuments(matchQuery);

  res.status(200).json({
    success: true,
    data: cards,
    total: totalCount
  });
});

/**
 * @description 创建学习会话
 * @route POST /api/study/session
 * @access 私密
 */
const createSession = asyncHandler(async (req, res, next) => {
  const { deckId, sessionType = 'mixed' } = req.body;

  if (deckId) {
    const deck = await Deck.findOne({ _id: deckId, isDeleted: false });
    if (!deck) {
      return next(new AppError('卡片组不存在', 404));
    }
    if (deck.createdBy.toString() !== req.user.id.toString() && !deck.isPublic) {
      return next(new AppError('无权访问该卡片组', 403));
    }
  }

  const activeSession = await StudySession.findOne({
    user: req.user.id,
    status: 'active'
  });

  if (activeSession) {
    activeSession.endSession();
    activeSession.status = 'interrupted';
    await activeSession.save();
  }

  const session = await StudySession.create({
    user: req.user.id,
    deck: deckId || undefined,
    sessionType,
    startTime: Date.now(),
    status: 'active'
  });

  res.status(201).json({
    success: true,
    message: '学习会话已创建',
    data: session
  });
});

/**
 * @description 提交复习结果
 * @route POST /api/study/review
 * @access 私密
 */
const submitReview = asyncHandler(async (req, res, next) => {
  const { cardId, result, responseTime = 0, sessionId } = req.body;

  if (!cardId) {
    return next(new AppError('请提供卡片ID', 400));
  }

  if (!result || !['forgotten', 'fuzzy', 'mastered'].includes(result)) {
    return next(new AppError('复习结果必须是 forgotten、fuzzy 或 mastered', 400));
  }

  const card = await Card.findOne({ _id: cardId, isDeleted: false });
  if (!card) {
    return next(new AppError('卡片不存在', 404));
  }

  let reviewRecord = await ReviewRecord.findOne({
    user: req.user.id,
    card: cardId
  });

  if (!reviewRecord) {
    reviewRecord = await ReviewRecord.create({
      user: req.user.id,
      card: cardId,
      deck: card.deck,
      masteryLevel: 0,
      reviewCount: 0,
      correctCount: 0,
      wrongCount: 0,
      lastReviewResult: null,
      lastReviewedAt: null,
      nextReviewAt: null,
      intervalDays: 0,
      easeFactor: 2.5,
      consecutiveCorrect: 0
    });
  }

  reviewRecord.updateReview(result, responseTime);
  await reviewRecord.save();

  if (sessionId) {
    const session = await StudySession.findById(sessionId);
    if (session && session.status === 'active' && session.user.toString() === req.user.id.toString()) {
      session.cardsReviewed++;

      switch (result) {
        case 'forgotten':
          session.forgottenCount++;
          session.wrongCount++;
          break;
        case 'fuzzy':
          session.fuzzyCount++;
          break;
        case 'mastered':
          session.masteredCount++;
          session.correctCount++;
          break;
      }

      await session.save();
    }
  }

  res.status(200).json({
    success: true,
    message: '复习结果已提交',
    data: {
      reviewRecord: {
        _id: reviewRecord._id,
        masteryLevel: reviewRecord.masteryLevel,
        reviewCount: reviewRecord.reviewCount,
        correctCount: reviewRecord.correctCount,
        wrongCount: reviewRecord.wrongCount,
        nextReviewAt: reviewRecord.nextReviewAt,
        intervalDays: reviewRecord.intervalDays,
        easeFactor: reviewRecord.easeFactor,
        consecutiveCorrect: reviewRecord.consecutiveCorrect,
        lastReviewResult: reviewRecord.lastReviewResult,
        lastReviewedAt: reviewRecord.lastReviewedAt
      }
    }
  });
});

/**
 * @description 结束学习会话
 * @route PUT /api/study/session/:id/end
 * @access 私密
 */
const endSession = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { notes } = req.body;

  const session = await StudySession.findById(id);
  if (!session) {
    return next(new AppError('学习会话不存在', 404));
  }

  if (session.user.toString() !== req.user.id.toString()) {
    return next(new AppError('无权结束该学习会话', 403));
  }

  if (session.status !== 'active') {
    return next(new AppError('该学习会话已经结束', 400));
  }

  session.endSession();

  if (notes) {
    if (notes.length > 200) {
      return next(new AppError('备注不能超过200个字符', 400));
    }
    session.notes = notes;
  }

  await session.save();

  const todayStats = await StudySession.getTodayStudyTime(req.user.id);

  res.status(200).json({
    success: true,
    message: '学习会话已结束',
    data: {
      session,
      todayStudyTime: todayStats
    }
  });
});

/**
 * @description 获取当前活跃的学习会话
 * @route GET /api/study/session/active
 * @access 私密
 */
const getActiveSession = asyncHandler(async (req, res, next) => {
  const session = await StudySession.findOne({
    user: req.user.id,
    status: 'active'
  }).populate('deck', 'name');

  res.status(200).json({
    success: true,
    data: session || null
  });
});

/**
 * @description 获取学习统计数据
 * @route GET /api/study/stats
 * @access 私密
 */
const getStudyStats = asyncHandler(async (req, res, next) => {
  const { startDate, endDate, deckId } = req.query;

  const stats = await StudySession.getUserStats(req.user.id, startDate, endDate);

  let deckProgress = null;
  if (deckId) {
    const deck = await Deck.findOne({ _id: deckId, isDeleted: false });
    if (deck) {
      deckProgress = await deck.getProgress(req.user.id);
    }
  }

  const todayStudyTime = await StudySession.getTodayStudyTime(req.user.id);

  const totalCards = await Card.countDocuments({
    createdBy: req.user.id,
    isDeleted: false
  });

  const masteredCards = await ReviewRecord.countDocuments({
    user: req.user.id,
    masteryLevel: 3
  });

  const learningCards = await ReviewRecord.countDocuments({
    user: req.user.id,
    masteryLevel: { $in: [1, 2] }
  });

  const dueToday = await ReviewRecord.countDocuments({
    user: req.user.id,
    nextReviewAt: { $lte: new Date() }
  });

  res.status(200).json({
    success: true,
    data: {
      ...stats,
      todayStudyTime,
      totalCards,
      masteredCards,
      learningCards,
      dueToday,
      deckProgress
    }
  });
});

module.exports = {
  getReviewCards,
  createSession,
  submitReview,
  endSession,
  getActiveSession,
  getStudyStats
};
