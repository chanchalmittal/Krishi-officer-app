const express = require('express');
const router = express.Router();

const Feedback = require('../models/Feedback');
const { asyncHandler } = require('../utils/asyncHandler');

/**
 * @route POST /api/feedback
 * @desc Submit user feedback for a message
 * @access Public
 */
router.post('/', asyncHandler(async (req, res) => {
  const {
    userId,
    conversationId,
    messageId,
    feedbackType,
    rating,
    comment,
    category
  } = req.body;

  // Validate required fields
  if (!messageId || !feedbackType) {
    return res.status(400).json({
      status: 'error',
      message: 'Message ID and feedback type are required'
    });
  }

  if (!['positive', 'negative'].includes(feedbackType)) {
    return res.status(400).json({
      status: 'error',
      message: 'Feedback type must be either "positive" or "negative"'
    });
  }

  try {
    // Check if feedback already exists for this message
    const existingFeedback = await Feedback.findOne({
      userId: userId || 'anonymous',
      messageId
    });

    if (existingFeedback) {
      // Update existing feedback
      existingFeedback.feedbackType = feedbackType;
      existingFeedback.rating = rating;
      existingFeedback.comment = comment;
      existingFeedback.category = category;
      
      await existingFeedback.save();

      return res.status(200).json({
        status: 'success',
        message: 'Feedback updated successfully',
        data: { feedback: existingFeedback }
      });
    }

    // Create new feedback
    const feedback = new Feedback({
      userId: userId || 'anonymous',
      conversationId,
      messageId,
      feedbackType,
      rating,
      comment,
      category
    });

    await feedback.save();

    res.status(201).json({
      status: 'success',
      message: 'Feedback submitted successfully',
      data: { feedback }
    });

  } catch (error) {
    console.error('Error submitting feedback:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error submitting feedback',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
}));

/**
 * @route GET /api/feedback/stats
 * @desc Get feedback statistics
 * @access Public
 */
router.get('/stats', asyncHandler(async (req, res) => {
  const { period = '30d', userId } = req.query;

  try {
    // Calculate date range
    const now = new Date();
    let startDate = new Date();
    
    switch (period) {
      case '7d':
        startDate.setDate(now.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(now.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(now.getDate() - 90);
        break;
      default:
        startDate.setDate(now.getDate() - 30);
    }

    const matchQuery = {
      createdAt: { $gte: startDate }
    };

    if (userId) {
      matchQuery.userId = userId;
    }

    const stats = await Feedback.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          positive: {
            $sum: { $cond: [{ $eq: ['$feedbackType', 'positive'] }, 1, 0] }
          },
          negative: {
            $sum: { $cond: [{ $eq: ['$feedbackType', 'negative'] }, 1, 0] }
          },
          averageRating: { $avg: '$rating' },
          categoryBreakdown: {
            $push: '$category'
          }
        }
      }
    ]);

    // Get category breakdown
    const categoryStats = await Feedback.aggregate([
      { $match: matchQuery },
      { $match: { category: { $exists: true, $ne: null } } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          averageRating: { $avg: '$rating' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Get recent feedback with comments
    const recentFeedback = await Feedback.find({
      ...matchQuery,
      comment: { $exists: true, $ne: '' }
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('conversationId', 'title')
      .select('feedbackType rating comment category createdAt');

    const result = {
      period,
      overview: stats[0] || {
        total: 0,
        positive: 0,
        negative: 0,
        averageRating: 0
      },
      categoryBreakdown: categoryStats,
      recentComments: recentFeedback,
      satisfactionRate: stats[0] ? 
        Math.round((stats[0].positive / stats[0].total) * 100) : 0
    };

    res.status(200).json({
      status: 'success',
      data: { stats: result }
    });

  } catch (error) {
    console.error('Error fetching feedback stats:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching feedback statistics'
    });
  }
}));

/**
 * @route GET /api/feedback/user/:userId
 * @desc Get feedback history for a specific user
 * @access Public
 */
router.get('/user/:userId', asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { limit = 20, page = 1 } = req.query;

  try {
    const feedback = await Feedback.find({ userId })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .populate('conversationId', 'title createdAt')
      .lean();

    const totalFeedback = await Feedback.countDocuments({ userId });

    res.status(200).json({
      status: 'success',
      data: {
        feedback,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalFeedback / parseInt(limit)),
          totalItems: totalFeedback,
          hasNextPage: page * limit < totalFeedback
        }
      }
    });

  } catch (error) {
    console.error('Error fetching user feedback:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching user feedback'
    });
  }
}));

/**
 * @route DELETE /api/feedback/:feedbackId
 * @desc Delete specific feedback
 * @access Public
 */
router.delete('/:feedbackId', asyncHandler(async (req, res) => {
  const { feedbackId } = req.params;

  try {
    const feedback = await Feedback.findByIdAndDelete(feedbackId);

    if (!feedback) {
      return res.status(404).json({
        status: 'error',
        message: 'Feedback not found'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Feedback deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting feedback:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error deleting feedback'
    });
  }
}));

/**
 * @route GET /api/feedback/export
 * @desc Export feedback data for analysis
 * @access Public (should be protected in production)
 */
router.get('/export', asyncHandler(async (req, res) => {
  const { startDate, endDate, format = 'json' } = req.query;

  try {
    const query = {};
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const feedback = await Feedback.find(query)
      .populate('conversationId', 'title')
      .sort({ createdAt: -1 })
      .lean();

    if (format === 'csv') {
      // Convert to CSV format
      const csvData = feedback.map(item => ({
        Date: item.createdAt.toISOString(),
        FeedbackType: item.feedbackType,
        Rating: item.rating || '',
        Category: item.category || '',
        Comment: item.comment || '',
        ConversationTitle: item.conversationId?.title || ''
      }));

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=feedback-export.csv');
      
      // Simple CSV conversion (in production, use a proper CSV library)
      const csvHeaders = Object.keys(csvData[0] || {}).join(',');
      const csvRows = csvData.map(row => Object.values(row).join(','));
      const csvContent = [csvHeaders, ...csvRows].join('\n');
      
      res.send(csvContent);
    } else {
      res.status(200).json({
        status: 'success',
        data: { feedback },
        exportInfo: {
          totalRecords: feedback.length,
          exportDate: new Date().toISOString(),
          dateRange: { startDate, endDate }
        }
      });
    }

  } catch (error) {
    console.error('Error exporting feedback:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error exporting feedback data'
    });
  }
}));

module.exports = router;