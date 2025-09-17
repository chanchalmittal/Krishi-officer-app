const express = require('express');
const router = express.Router();

const User = require('../models/User');
const { validateUserProfile } = require('../middleware/validation');
const { asyncHandler } = require('../utils/asyncHandler');

/**
 * @route POST /api/user/profile
 * @desc Create or update user profile
 * @access Public
 */
router.post('/profile', validateUserProfile, asyncHandler(async (req, res) => {
  const {
    id,
    name,
    location,
    district,
    phoneNumber,
    farmSize,
    crops,
    season,
    experience,
    preferredLanguage
  } = req.body;

  try {
    let user;
    
    if (id) {
      // Update existing user
      user = await User.findByIdAndUpdate(
        id,
        {
          name,
          location,
          district,
          phoneNumber,
          farmSize,
          crops,
          season,
          experience,
          preferredLanguage,
          profileCompleted: true,
          lastActive: new Date()
        },
        { new: true, upsert: true }
      );
    } else {
      // Create new user
      user = new User({
        name,
        location,
        district,
        phoneNumber,
        farmSize,
        crops,
        season,
        experience,
        preferredLanguage,
        profileCompleted: true
      });
      await user.save();
    }

    res.status(200).json({
      status: 'success',
      data: { user },
      message: 'Profile saved successfully'
    });

  } catch (error) {
    console.error('Error saving user profile:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error saving profile',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
}));

/**
 * @route GET /api/user/profile/:userId
 * @desc Get user profile by ID
 * @access Public
 */
router.get('/profile/:userId', asyncHandler(async (req, res) => {
  const { userId } = req.params;

  try {
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User profile not found'
      });
    }

    // Update last active timestamp
    user.lastActive = new Date();
    await user.save();

    res.status(200).json({
      status: 'success',
      data: { user }
    });

  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching profile'
    });
  }
}));

/**
 * @route PUT /api/user/profile/:userId
 * @desc Update user profile
 * @access Public
 */
router.put('/profile/:userId', validateUserProfile, asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const updateData = req.body;

  try {
    const user = await User.findByIdAndUpdate(
      userId,
      {
        ...updateData,
        lastActive: new Date()
      },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: { user },
      message: 'Profile updated successfully'
    });

  } catch (error) {
    console.error('Error updating user profile:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error updating profile'
    });
  }
}));

/**
 * @route DELETE /api/user/profile/:userId
 * @desc Delete user profile and associated data
 * @access Public
 */
router.delete('/profile/:userId', asyncHandler(async (req, res) => {
  const { userId } = req.params;

  try {
    const user = await User.findByIdAndDelete(userId);

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    // Also delete associated conversations and feedback
    const Conversation = require('../models/Conversation');
    const Feedback = require('../models/Feedback');
    
    await Promise.all([
      Conversation.deleteMany({ userId }),
      Feedback.deleteMany({ userId })
    ]);

    res.status(200).json({
      status: 'success',
      message: 'Profile and associated data deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting user profile:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error deleting profile'
    });
  }
}));

/**
 * @route GET /api/user/stats/:userId
 * @desc Get user statistics and analytics
 * @access Public
 */
router.get('/stats/:userId', asyncHandler(async (req, res) => {
  const { userId } = req.params;

  try {
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    const Conversation = require('../models/Conversation');
    const Feedback = require('../models/Feedback');

    const [
      totalConversations,
      totalMessages,
      positiveFeedback,
      negativeFeedback,
      recentConversations
    ] = await Promise.all([
      Conversation.countDocuments({ userId }),
      Conversation.aggregate([
        { $match: { userId: user._id } },
        { $project: { messageCount: { $size: '$messages' } } },
        { $group: { _id: null, total: { $sum: '$messageCount' } } }
      ]),
      Feedback.countDocuments({ userId, feedbackType: 'positive' }),
      Feedback.countDocuments({ userId, feedbackType: 'negative' }),
      Conversation.find({ userId })
        .sort({ lastActivity: -1 })
        .limit(5)
        .select('title lastActivity messages')
    ]);

    const stats = {
      profile: {
        name: user.name,
        location: user.location,
        district: user.district,
        crops: user.crops,
        joinedDate: user.createdAt,
        lastActive: user.lastActive
      },
      usage: {
        totalConversations,
        totalMessages: totalMessages[0]?.total || 0,
        averageMessagesPerConversation: totalConversations > 0 
          ? Math.round((totalMessages[0]?.total || 0) / totalConversations) 
          : 0
      },
      feedback: {
        positive: positiveFeedback,
        negative: negativeFeedback,
        total: positiveFeedback + negativeFeedback,
        satisfaction: positiveFeedback + negativeFeedback > 0 
          ? Math.round((positiveFeedback / (positiveFeedback + negativeFeedback)) * 100)
          : 0
      },
      recentActivity: recentConversations.map(conv => ({
        id: conv._id,
        title: conv.title,
        lastActivity: conv.lastActivity,
        messageCount: conv.messages.length
      }))
    };

    res.status(200).json({
      status: 'success',
      data: { stats }
    });

  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching user statistics'
    });
  }
}));

module.exports = router;