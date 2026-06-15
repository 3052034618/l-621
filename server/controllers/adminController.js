/**
 * 管理员控制器
 * 功能：处理管理员后台相关操作，包括社区审核、用户管理、数据统计等
 */

const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Deck = require('../models/Deck');
const Card = require('../models/Card');
const StudySession = require('../models/StudySession');
const { AppError } = require('../middleware/error');

/**
 * @description 获取待审核的社区卡片组列表
 * @route GET /api/admin/community/pending
 * @access 私密 - 管理员
 */
const getPendingCommunityDecks = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const sort = req.query.sort || '-createdAt';

  const skip = (page - 1) * limit;

  const query = {
    communityStatus: 'pending',
    isDeleted: false
  };

  const decks = await Deck.find(query)
    .sort(sort)
    .skip(skip)
    .limit(limit)
    .populate('createdBy', 'username email avatar')
    .populate('category', 'name')
    .populate('cardCount');

  const total = await Deck.countDocuments(query);

  res.status(200).json({
    success: true,
    count: decks.length,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    data: decks
  });
});

/**
 * @description 审核通过社区卡片组
 * @route PUT /api/admin/community/:id/approve
 * @access 私密 - 管理员
 */
const approveCommunityDeck = asyncHandler(async (req, res, next) => {
  const { reviewComment } = req.body;

  const deck = await Deck.findOne({
    _id: req.params.id,
    communityStatus: 'pending',
    isDeleted: false
  });

  if (!deck) {
    return next(new AppError('待审核的卡片组不存在', 404));
  }

  deck.communityStatus = 'approved';
  deck.reviewComment = reviewComment || '';
  deck.reviewedAt = Date.now();
  deck.reviewedBy = req.user.id;
  deck.publishedAt = Date.now();
  deck.isPublic = true;

  await deck.save();

  res.status(200).json({
    success: true,
    message: '卡片组审核通过',
    data: deck
  });
});

/**
 * @description 审核拒绝社区卡片组
 * @route PUT /api/admin/community/:id/reject
 * @access 私密 - 管理员
 */
const rejectCommunityDeck = asyncHandler(async (req, res, next) => {
  const { reviewComment } = req.body;

  if (!reviewComment) {
    return next(new AppError('请填写拒绝原因', 400));
  }

  const deck = await Deck.findOne({
    _id: req.params.id,
    communityStatus: 'pending',
    isDeleted: false
  });

  if (!deck) {
    return next(new AppError('待审核的卡片组不存在', 404));
  }

  deck.communityStatus = 'rejected';
  deck.reviewComment = reviewComment;
  deck.reviewedAt = Date.now();
  deck.reviewedBy = req.user.id;

  await deck.save();

  res.status(200).json({
    success: true,
    message: '卡片组审核拒绝',
    data: deck
  });
});

/**
 * @description 获取平台活跃度统计
 * @route GET /api/admin/stats/activity
 * @access 私密 - 管理员
 */
const getActivityStats = asyncHandler(async (req, res, next) => {
  const days = parseInt(req.query.days) || 30;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const userTrend = await User.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  const deckTrend = await Deck.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate },
        isDeleted: false
      }
    },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  const cardTrend = await Card.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate },
        isDeleted: false
      }
    },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  const studyTimeTrend = await StudySession.aggregate([
    {
      $match: {
        startTime: { $gte: startDate },
        status: 'completed'
      }
    },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$startTime' }
        },
        totalMinutes: { $sum: { $divide: ['$duration', 60] } }
      }
    },
    {
      $project: {
        _id: 1,
        minutes: { $round: ['$totalMinutes', 2] }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  const totalUsers = await User.countDocuments();
  const totalDecks = await Deck.countDocuments({ isDeleted: false });
  const totalCards = await Card.countDocuments({ isDeleted: false });

  const totalStudyTimeResult = await StudySession.aggregate([
    {
      $match: {
        startTime: { $gte: startDate },
        status: 'completed'
      }
    },
    {
      $group: {
        _id: null,
        totalMinutes: { $sum: { $divide: ['$duration', 60] } }
      }
    }
  ]);

  const totalStudyTime = totalStudyTimeResult.length > 0
    ? Math.round(totalStudyTimeResult[0].totalMinutes * 100) / 100
    : 0;

  res.status(200).json({
    success: true,
    data: {
      summary: {
        totalUsers,
        totalDecks,
        totalCards,
        totalStudyTime,
        periodDays: days
      },
      trends: {
        userTrend,
        deckTrend,
        cardTrend,
        studyTimeTrend
      }
    }
  });
});

/**
 * @description 获取用户列表（管理员）
 * @route GET /api/admin/users
 * @access 私密 - 管理员
 */
const getUsers = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const sort = req.query.sort || '-createdAt';
  const keyword = req.query.keyword || '';
  const role = req.query.role || '';
  const isActive = req.query.isActive;

  const query = {};

  if (keyword) {
    query.$or = [
      { username: { $regex: keyword, $options: 'i' } },
      { email: { $regex: keyword, $options: 'i' } }
    ];
  }

  if (role) {
    query.role = role;
  }

  if (isActive !== undefined && isActive !== '') {
    query.isActive = isActive === 'true';
  }

  const skip = (page - 1) * limit;

  const users = await User.find(query)
    .sort(sort)
    .skip(skip)
    .limit(limit)
    .select('-password -resetPasswordToken -resetPasswordExpire -verificationToken -verificationExpire');

  const total = await User.countDocuments(query);

  res.status(200).json({
    success: true,
    count: users.length,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    data: users
  });
});

/**
 * @description 禁用用户
 * @route PUT /api/admin/users/:id/disable
 * @access 私密 - 管理员
 */
const disableUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(new AppError('用户不存在', 404));
  }

  if (user.id === req.user.id) {
    return next(new AppError('不能禁用自己的账户', 400));
  }

  if (user.role === 'admin' && req.user.role !== 'superadmin') {
    return next(new AppError('没有权限禁用管理员账户', 403));
  }

  user.isActive = false;
  await user.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: '用户已禁用',
    data: user.toPublicJSON()
  });
});

/**
 * @description 启用用户
 * @route PUT /api/admin/users/:id/enable
 * @access 私密 - 管理员
 */
const enableUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(new AppError('用户不存在', 404));
  }

  user.isActive = true;
  await user.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: '用户已启用',
    data: user.toPublicJSON()
  });
});

/**
 * @description 获取平台统计概览
 * @route GET /api/admin/stats/overview
 * @access 私密 - 管理员
 */
const getStatsOverview = asyncHandler(async (req, res, next) => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const totalUsers = await User.countDocuments();
  const activeUsers = await User.countDocuments({ isActive: true });
  const verifiedUsers = await User.countDocuments({ isVerified: true });
  const adminUsers = await User.countDocuments({ role: 'admin' });

  const totalDecks = await Deck.countDocuments({ isDeleted: false });
  const publicDecks = await Deck.countDocuments({ isPublic: true, isDeleted: false });
  const pendingDecks = await Deck.countDocuments({ communityStatus: 'pending', isDeleted: false });
  const approvedDecks = await Deck.countDocuments({ communityStatus: 'approved', isDeleted: false });

  const totalCards = await Card.countDocuments({ isDeleted: false });

  const newUsersToday = await User.countDocuments({
    createdAt: { $gte: today }
  });

  const newUsersLast30Days = await User.countDocuments({
    createdAt: { $gte: thirtyDaysAgo }
  });

  const newDecksLast30Days = await Deck.countDocuments({
    createdAt: { $gte: thirtyDaysAgo },
    isDeleted: false
  });

  const newCardsLast30Days = await Card.countDocuments({
    createdAt: { $gte: thirtyDaysAgo },
    isDeleted: false
  });

  const studyTimeResult = await StudySession.aggregate([
    {
      $match: {
        status: 'completed'
      }
    },
    {
      $group: {
        _id: null,
        totalMinutes: { $sum: { $divide: ['$duration', 60] } }
      }
    }
  ]);

  const totalStudyTime = studyTimeResult.length > 0
    ? Math.round(studyTimeResult[0].totalMinutes * 100) / 100
    : 0;

  const studyTimeLast30DaysResult = await StudySession.aggregate([
    {
      $match: {
        startTime: { $gte: thirtyDaysAgo },
        status: 'completed'
      }
    },
    {
      $group: {
        _id: null,
        totalMinutes: { $sum: { $divide: ['$duration', 60] } }
      }
    }
  ]);

  const studyTimeLast30Days = studyTimeLast30DaysResult.length > 0
    ? Math.round(studyTimeLast30DaysResult[0].totalMinutes * 100) / 100
    : 0;

  const activeSessionsToday = await StudySession.countDocuments({
    startTime: { $gte: today },
    status: 'completed'
  });

  res.status(200).json({
    success: true,
    data: {
      users: {
        total: totalUsers,
        active: activeUsers,
        verified: verifiedUsers,
        admins: adminUsers,
        newToday: newUsersToday,
        newLast30Days: newUsersLast30Days
      },
      decks: {
        total: totalDecks,
        public: publicDecks,
        pending: pendingDecks,
        approved: approvedDecks,
        newLast30Days: newDecksLast30Days
      },
      cards: {
        total: totalCards,
        newLast30Days: newCardsLast30Days
      },
      study: {
        totalStudyTimeMinutes: totalStudyTime,
        studyTimeLast30DaysMinutes: studyTimeLast30Days,
        activeSessionsToday
      }
    }
  });
});

module.exports = {
  getPendingCommunityDecks,
  approveCommunityDeck,
  rejectCommunityDeck,
  getActivityStats,
  getUsers,
  disableUser,
  enableUser,
  getStatsOverview
};
