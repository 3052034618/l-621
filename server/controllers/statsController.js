/**
 * 统计报告控制器
 * 功能：处理用户统计概览、掌握率趋势、学习报告、PDF生成、数据导出等统计相关操作
 */

const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const Deck = require('../models/Deck');
const Card = require('../models/Card');
const ReviewRecord = require('../models/ReviewRecord');
const StudySession = require('../models/StudySession');
const { AppError } = require('../middleware/error');

let jsPDF = null;
try {
  jsPDF = require('jspdf');
  if (jsPDF.default) {
    jsPDF = jsPDF.default;
  }
} catch (err) {
  console.warn('jspdf 未安装，PDF导出功能将不可用。请运行: npm install jspdf');
}

/**
 * @description 获取用户概览统计（总卡片数、已掌握、学习时长、今日学习）
 * @route GET /api/stats/overview
 * @access 私密
 */
const getOverviewStats = asyncHandler(async (req, res, next) => {
  const userId = req.user.id;

  const totalDecks = await Deck.countDocuments({
    createdBy: userId,
    isDeleted: false
  });

  const totalCards = await Card.countDocuments({
    createdBy: userId,
    isDeleted: false
  });

  const masteredCards = await ReviewRecord.countDocuments({
    user: userId,
    masteryLevel: { $gte: 3 }
  });

  const totalStudyTime = await StudySession.aggregate([
    {
      $match: {
        user: mongoose.Types.ObjectId(userId),
        status: 'completed'
      }
    },
    {
      $group: {
        _id: null,
        totalDuration: { $sum: '$duration' }
      }
    }
  ]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const todayStudy = await StudySession.aggregate([
    {
      $match: {
        user: mongoose.Types.ObjectId(userId),
        status: 'completed',
        startTime: { $gte: today, $lt: tomorrow }
      }
    },
    {
      $group: {
        _id: null,
        totalDuration: { $sum: '$duration' },
        totalCards: { $sum: '$cardsReviewed' }
      }
    }
  ]);

  const todayStats = todayStudy.length > 0 ? todayStudy[0] : { totalDuration: 0, totalCards: 0 };

  const learningCards = await ReviewRecord.countDocuments({
    user: userId,
    masteryLevel: { $in: [1, 2] }
  });

  const newCards = totalCards - masteredCards - learningCards;

  const accuracyResult = await StudySession.aggregate([
    {
      $match: {
        user: mongoose.Types.ObjectId(userId),
        status: 'completed',
        cardsReviewed: { $gt: 0 }
      }
    },
    {
      $group: {
        _id: null,
        totalCorrect: { $sum: '$correctCount' },
        totalCards: { $sum: '$cardsReviewed' }
      }
    }
  ]);

  const accuracy = accuracyResult.length > 0 && accuracyResult[0].totalCards > 0
    ? Math.round((accuracyResult[0].totalCorrect / accuracyResult[0].totalCards) * 100)
    : 0;

  res.status(200).json({
    success: true,
    data: {
      totalDecks,
      totalCards,
      masteredCards,
      learningCards,
      newCards,
      masteryRate: totalCards > 0 ? Math.round((masteredCards / totalCards) * 100) : 0,
      totalStudyTime: totalStudyTime.length > 0 ? totalStudyTime[0].totalDuration : 0,
      accuracy,
      today: {
        studyTime: todayStats.totalDuration,
        cardsReviewed: todayStats.totalCards
      }
    }
  });
});

/**
 * @description 获取掌握率趋势数据（按天/周/月）
 * @route GET /api/stats/mastery-trend
 * @access 私密
 */
const getMasteryTrend = asyncHandler(async (req, res, next) => {
  const { period = 'week' } = req.query;
  const userId = req.user.id;

  let dateFormat, groupFormat, days;

  switch (period) {
    case 'day':
      dateFormat = '%Y-%m-%d %H:00';
      groupFormat = '%Y-%m-%d %H:00';
      days = 1;
      break;
    case 'week':
      dateFormat = '%Y-%m-%d';
      groupFormat = '%Y-%m-%d';
      days = 7;
      break;
    case 'month':
      dateFormat = '%Y-%m-%d';
      groupFormat = '%Y-%m-%d';
      days = 30;
      break;
    default:
      dateFormat = '%Y-%m-%d';
      groupFormat = '%Y-%m-%d';
      days = 7;
  }

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  startDate.setHours(0, 0, 0, 0);

  const reviewTrend = await ReviewRecord.aggregate([
    {
      $match: {
        user: mongoose.Types.ObjectId(userId),
        lastReviewedAt: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: {
          $dateToString: {
            format: groupFormat,
            date: '$lastReviewedAt'
          }
        },
        mastered: {
          $sum: {
            $cond: [{ $gte: ['$masteryLevel', 3] }, 1, 0]
          }
        },
        learning: {
          $sum: {
            $cond: [{ $in: ['$masteryLevel', [1, 2]] }, 1, 0]
          }
        },
        total: { $sum: 1 }
      }
    },
    {
      $sort: { _id: 1 }
    }
  ]);

  const studyTimeTrend = await StudySession.aggregate([
    {
      $match: {
        user: mongoose.Types.ObjectId(userId),
        status: 'completed',
        startTime: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: {
          $dateToString: {
            format: groupFormat,
            date: '$startTime'
          }
        },
        studyTime: { $sum: '$duration' },
        cardsReviewed: { $sum: '$cardsReviewed' }
      }
    },
    {
      $sort: { _id: 1 }
    }
  ]);

  const dates = [];
  for (let i = 0; i <= days; i++) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + i);
    if (period === 'day') {
      for (let h = 0; h < 24; h++) {
        const hd = new Date(d);
        hd.setHours(h, 0, 0, 0);
        dates.push(hd.toISOString().slice(0, 13) + ':00');
      }
      break;
    } else {
      dates.push(d.toISOString().slice(0, 10));
    }
  }

  const masteryTrendData = dates.map(date => {
    const reviewData = reviewTrend.find(r => r._id === date);
    const studyData = studyTimeTrend.find(s => s._id === date);

    return {
      date,
      mastered: reviewData ? reviewData.mastered : 0,
      learning: reviewData ? reviewData.learning : 0,
      total: reviewData ? reviewData.total : 0,
      masteryRate: reviewData && reviewData.total > 0
        ? Math.round((reviewData.mastered / reviewData.total) * 100)
        : 0,
      studyTime: studyData ? studyData.studyTime : 0,
      cardsReviewed: studyData ? studyData.cardsReviewed : 0
    };
  });

  res.status(200).json({
    success: true,
    data: {
      period,
      trend: masteryTrendData
    }
  });
});

/**
 * @description 获取周/月学习报告数据
 * @route GET /api/stats/report
 * @access 私密
 */
const getStudyReport = asyncHandler(async (req, res, next) => {
  const { period = 'week' } = req.query;
  const userId = req.user.id;

  const days = period === 'month' ? 30 : 7;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  startDate.setHours(0, 0, 0, 0);

  const sessionStats = await StudySession.aggregate([
    {
      $match: {
        user: mongoose.Types.ObjectId(userId),
        status: 'completed',
        startTime: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: null,
        totalDuration: { $sum: '$duration' },
        totalSessions: { $sum: 1 },
        totalCards: { $sum: '$cardsReviewed' },
        totalCorrect: { $sum: '$correctCount' },
        totalWrong: { $sum: '$wrongCount' },
        totalMastered: { $sum: '$masteredCount' },
        totalFuzzy: { $sum: '$fuzzyCount' },
        totalForgotten: { $sum: '$forgottenCount' }
      }
    }
  ]);

  const dailyBreakdown = await StudySession.aggregate([
    {
      $match: {
        user: mongoose.Types.ObjectId(userId),
        status: 'completed',
        startTime: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: {
          $dateToString: {
            format: '%Y-%m-%d',
            date: '$startTime'
          }
        },
        studyTime: { $sum: '$duration' },
        cardsReviewed: { $sum: '$cardsReviewed' },
        sessions: { $sum: 1 }
      }
    },
    {
      $sort: { _id: 1 }
    }
  ]);

  const deckPerformance = await StudySession.aggregate([
    {
      $match: {
        user: mongoose.Types.ObjectId(userId),
        status: 'completed',
        startTime: { $gte: startDate },
        deck: { $ne: null }
      }
    },
    {
      $group: {
        _id: '$deck',
        studyTime: { $sum: '$duration' },
        cardsReviewed: { $sum: '$cardsReviewed' },
        correctCount: { $sum: '$correctCount' },
        sessions: { $sum: 1 }
      }
    },
    {
      $sort: { cardsReviewed: -1 }
    },
    {
      $limit: 5
    }
  ]);

  const decks = await Deck.find({
    _id: { $in: deckPerformance.map(d => d._id) }
  }).select('name');

  const deckMap = {};
  decks.forEach(deck => {
    deckMap[deck._id] = deck.name;
  });

  const stats = sessionStats.length > 0 ? sessionStats[0] : {
    totalDuration: 0,
    totalSessions: 0,
    totalCards: 0,
    totalCorrect: 0,
    totalWrong: 0,
    totalMastered: 0,
    totalFuzzy: 0,
    totalForgotten: 0
  };

  const avgDailyStudyTime = days > 0 ? Math.round(stats.totalDuration / days) : 0;
  const accuracy = stats.totalCards > 0 ? Math.round((stats.totalCorrect / stats.totalCards) * 100) : 0;

  const studyDays = dailyBreakdown.length;
  const consistency = days > 0 ? Math.round((studyDays / days) * 100) : 0;

  res.status(200).json({
    success: true,
    data: {
      period,
      summary: {
        totalStudyTime: stats.totalDuration,
        avgDailyStudyTime,
        totalSessions: stats.totalSessions,
        totalCardsReviewed: stats.totalCards,
        accuracy,
        consistency,
        studyDays,
        totalMastered: stats.totalMastered,
        totalFuzzy: stats.totalFuzzy,
        totalForgotten: stats.totalForgotten
      },
      dailyBreakdown,
      topDecks: deckPerformance.map(d => ({
        deckId: d._id,
        deckName: deckMap[d._id] || '未知卡片组',
        studyTime: d.studyTime,
        cardsReviewed: d.cardsReviewed,
        accuracy: d.cardsReviewed > 0 ? Math.round((d.correctCount / d.cardsReviewed) * 100) : 0,
        sessions: d.sessions
      }))
    }
  });
});

/**
 * @description 生成PDF报告
 * @route GET /api/stats/report/pdf
 * @access 私密
 */
const generatePDFReport = asyncHandler(async (req, res, next) => {
  if (!jsPDF) {
    return next(new AppError('PDF导出功能不可用，请先安装 jspdf 依赖', 500));
  }

  const { period = 'week' } = req.query;
  const userId = req.user.id;

  const days = period === 'month' ? 30 : 7;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  startDate.setHours(0, 0, 0, 0);
  const endDate = new Date();

  const sessionStats = await StudySession.aggregate([
    {
      $match: {
        user: mongoose.Types.ObjectId(userId),
        status: 'completed',
        startTime: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: null,
        totalDuration: { $sum: '$duration' },
        totalSessions: { $sum: 1 },
        totalCards: { $sum: '$cardsReviewed' },
        totalCorrect: { $sum: '$correctCount' }
      }
    }
  ]);

  const stats = sessionStats.length > 0 ? sessionStats[0] : {
    totalDuration: 0,
    totalSessions: 0,
    totalCards: 0,
    totalCorrect: 0
  };

  const totalMastered = await ReviewRecord.countDocuments({
    user: userId,
    masteryLevel: { $gte: 3 },
    lastReviewedAt: { $gte: startDate }
  });

  const accuracy = stats.totalCards > 0 ? Math.round((stats.totalCorrect / stats.totalCards) * 100) : 0;

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}小时${minutes}分钟`;
    }
    return `${minutes}分钟`;
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const doc = new jsPDF();

  doc.setFontSize(20);
  doc.text('学习报告', 105, 20, { align: 'center' });

  doc.setFontSize(12);
  doc.text(`报告周期: ${formatDate(startDate)} - ${formatDate(endDate)}`, 105, 30, { align: 'center' });
  doc.text(`用户: ${req.user.username}`, 105, 38, { align: 'center' });

  doc.setFontSize(14);
  doc.text('学习概览', 20, 55);

  doc.setFontSize(12);
  const summaryY = 65;
  const lineHeight = 8;

  doc.text(`总学习时长: ${formatTime(stats.totalDuration)}`, 25, summaryY);
  doc.text(`平均每日学习: ${formatTime(days > 0 ? Math.round(stats.totalDuration / days) : 0)}`, 25, summaryY + lineHeight);
  doc.text(`学习会话数: ${stats.totalSessions} 次`, 25, summaryY + lineHeight * 2);
  doc.text(`复习卡片数: ${stats.totalCards} 张`, 25, summaryY + lineHeight * 3);

  doc.text(`正确率: ${accuracy}%`, 120, summaryY);
  doc.text(`新掌握卡片: ${totalMastered} 张`, 120, summaryY + lineHeight);

  doc.setFontSize(14);
  doc.text('学习建议', 20, 110);

  doc.setFontSize(11);
  const suggestionY = 120;
  let suggestions = [];

  if (stats.totalDuration === 0) {
    suggestions.push('您在本周期内还没有学习记录，建议每天学习15-30分钟。');
    suggestions.push('可以从复习已有的卡片开始，保持学习习惯。');
  } else {
    if (accuracy < 60) {
      suggestions.push('正确率较低，建议放慢学习速度，确保每张卡片真正理解。');
    } else if (accuracy >= 80) {
      suggestions.push('正确率很好！可以考虑增加学习难度或学习新内容。');
    }

    if (stats.totalDuration / days < 900) {
      suggestions.push('每日学习时间不足15分钟，建议增加学习时间以获得更好效果。');
    } else if (stats.totalDuration / days >= 3600) {
      suggestions.push('学习很努力！注意劳逸结合，避免过度疲劳。');
    }

    if (stats.totalSessions < days / 2) {
      suggestions.push('学习频率较低，建议保持每天学习，间隔重复效果更好。');
    } else {
      suggestions.push('学习频率很好，继续保持这个节奏！');
    }
  }

  suggestions.forEach((suggestion, index) => {
    doc.text(`${index + 1}. ${suggestion}`, 25, suggestionY + index * lineHeight);
  });

  doc.setFontSize(10);
  doc.text('报告生成时间: ' + new Date().toLocaleString('zh-CN'), 105, 280, { align: 'center' });

  const pdfBuffer = doc.output('arraybuffer');

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="学习报告_${period}_${Date.now()}.pdf"`);
  res.send(Buffer.from(pdfBuffer));
});

/**
 * @description 导出学习数据为JSON
 * @route GET /api/stats/export
 * @access 私密
 */
const exportLearningData = asyncHandler(async (req, res, next) => {
  const userId = req.user.id;

  const decks = await Deck.find({
    createdBy: userId,
    isDeleted: false
  }).select('-__v');

  const cards = await Card.find({
    createdBy: userId,
    isDeleted: false
  }).select('-__v');

  const reviewRecords = await ReviewRecord.find({
    user: userId
  }).select('-__v');

  const studySessions = await StudySession.find({
    user: userId,
    status: 'completed'
  }).select('-__v');

  const exportData = {
    exportInfo: {
      exportedAt: new Date().toISOString(),
      exportedBy: {
        id: userId,
        username: req.user.username,
        email: req.user.email
      },
      version: '1.0'
    },
    userProfile: {
      username: req.user.username,
      email: req.user.email,
      createdAt: req.user.createdAt
    },
    decks: decks.map(deck => deck.toObject()),
    cards: cards.map(card => card.toObject()),
    reviewRecords: reviewRecords.map(record => record.toObject()),
    studySessions: studySessions.map(session => session.toObject()),
    statistics: {
      totalDecks: decks.length,
      totalCards: cards.length,
      totalReviewRecords: reviewRecords.length,
      totalStudySessions: studySessions.length,
      totalStudyTime: studySessions.reduce((sum, s) => sum + s.duration, 0)
    }
  };

  const fileName = `学习数据导出_${Date.now()}.json`;

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
  res.json(exportData);
});

/**
 * @description 获取待复习卡片统计
 * @route GET /api/stats/review-due
 * @access 私密
 */
const getReviewDueStats = asyncHandler(async (req, res, next) => {
  const userId = req.user.id;
  const now = new Date();

  const dueCards = await ReviewRecord.aggregate([
    {
      $match: {
        user: mongoose.Types.ObjectId(userId),
        nextReviewAt: { $lte: now }
      }
    },
    {
      $group: {
        _id: '$deck',
        count: { $sum: 1 }
      }
    }
  ]);

  const deckIds = dueCards.map(d => d._id);
  const decks = await Deck.find({
    _id: { $in: deckIds },
    isDeleted: false
  }).select('name');

  const deckMap = {};
  decks.forEach(deck => {
    deckMap[deck._id] = deck.name;
  });

  const totalDue = dueCards.reduce((sum, d) => sum + d.count, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const todayDue = await ReviewRecord.countDocuments({
    user: userId,
    nextReviewAt: { $gte: today, $lt: tomorrow }
  });

  const weekLater = new Date(today);
  weekLater.setDate(weekLater.getDate() + 7);

  const weekDue = await ReviewRecord.countDocuments({
    user: userId,
    nextReviewAt: { $gte: today, $lt: weekLater }
  });

  res.status(200).json({
    success: true,
    data: {
      totalDue,
      todayDue,
      weekDue,
      byDeck: dueCards.map(d => ({
        deckId: d._id,
        deckName: deckMap[d._id] || '未知卡片组',
        count: d.count
      })).sort((a, b) => b.count - a.count)
    }
  });
});

module.exports = {
  getOverviewStats,
  getMasteryTrend,
  getStudyReport,
  generatePDFReport,
  exportLearningData,
  getReviewDueStats
};
