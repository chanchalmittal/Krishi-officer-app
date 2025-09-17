const express = require('express');
const multer = require('multer');
const router = express.Router();

const Conversation = require('../models/Conversation');
const aiService = require('../services/aiService');
const imageAnalysisService = require('../services/imageAnalysisService');
const { validateMessage } = require('../middleware/validation');
const { asyncHandler } = require('../utils/asyncHandler');

// Configure multer for image uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

/**
 * @route POST /api/chat/message
 * @desc Send a text message and get AI response
 * @access Public
 */
router.post('/message', validateMessage, asyncHandler(async (req, res) => {
  const { message, userId, userProfile, conversationId } = req.body;

  try {
    // Find or create conversation
    let conversation;
    if (conversationId) {
      conversation = await Conversation.findById(conversationId);
    } else {
      conversation = new Conversation({
        userId: userId || 'anonymous',
        context: {
          location: userProfile?.location,
          crops: userProfile?.crops,
          season: userProfile?.season
        }
      });
    }

    // Add user message to conversation
    const userMessage = {
      text: message,
      sender: 'user',
      messageType: 'text'
    };
    conversation.messages.push(userMessage);

    // Generate AI response
    const aiResponse = await aiService.generateResponse(message, userProfile);

    // Add bot response to conversation
    const botMessage = {
      text: aiResponse.response,
      sender: 'bot',
      messageType: 'text',
      metadata: {
        confidence: aiResponse.confidence,
        processingTime: aiResponse.processingTime,
        aiModel: aiResponse.model
      }
    };
    conversation.messages.push(botMessage);

    // Save conversation
    await conversation.save();

    res.status(200).json({
      status: 'success',
      data: {
        response: aiResponse.response,
        messageId: botMessage._id,
        conversationId: conversation._id,
        canEscalate: aiResponse.confidence < 0.7, // Low confidence queries can be escalated
        metadata: botMessage.metadata
      }
    });

  } catch (error) {
    console.error('Error processing message:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error processing your message',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
}));

/**
 * @route POST /api/chat/upload-image
 * @desc Upload and analyze plant/crop image
 * @access Public
 */
router.post('/upload-image', upload.single('image'), asyncHandler(async (req, res) => {
  const { message, userId, userProfile } = req.body;
  const imageFile = req.file;

  if (!imageFile) {
    return res.status(400).json({
      status: 'error',
      message: 'No image file uploaded'
    });
  }

  try {
    // Analyze the uploaded image
    const imageAnalysis = await imageAnalysisService.analyzeImage(imageFile);

    // Find or create conversation
    const conversation = new Conversation({
      userId: userId || 'anonymous',
      context: {
        location: userProfile?.location,
        crops: userProfile?.crops,
        season: userProfile?.season
      }
    });

    // Add user message with image
    const userMessage = {
      text: message || 'Image uploaded for analysis',
      sender: 'user',
      messageType: 'image',
      imageUrl: imageAnalysis.imageUrl
    };
    conversation.messages.push(userMessage);

    // Generate AI response based on image analysis and text
    const combinedQuery = `${message || ''} [Image Analysis: ${imageAnalysis.description}]`;
    const aiResponse = await aiService.generateResponse(combinedQuery, userProfile, {
      imageAnalysis: imageAnalysis
    });

    // Add bot response
    const botMessage = {
      text: aiResponse.response,
      sender: 'bot',
      messageType: 'text',
      metadata: {
        confidence: aiResponse.confidence,
        processingTime: aiResponse.processingTime,
        aiModel: aiResponse.model,
        imageAnalysis: {
          detectedDisease: imageAnalysis.disease,
          confidence: imageAnalysis.confidence,
          recommendations: imageAnalysis.recommendations
        }
      }
    };
    conversation.messages.push(botMessage);

    await conversation.save();

    res.status(200).json({
      status: 'success',
      data: {
        response: aiResponse.response,
        messageId: botMessage._id,
        conversationId: conversation._id,
        imageAnalysis: imageAnalysis,
        canEscalate: aiResponse.confidence < 0.7
      }
    });

  } catch (error) {
    console.error('Error processing image:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error analyzing image',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
}));

/**
 * @route GET /api/chat/history/:userId
 * @desc Get conversation history for a user
 * @access Public
 */
router.get('/history/:userId', asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { limit = 50, page = 1 } = req.query;

  try {
    const conversations = await Conversation.find({ userId })
      .sort({ lastActivity: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .select('title messages status lastActivity createdAt')
      .lean();

    const totalConversations = await Conversation.countDocuments({ userId });

    res.status(200).json({
      status: 'success',
      data: {
        conversations,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalConversations / parseInt(limit)),
          totalConversations,
          hasNextPage: page * limit < totalConversations
        }
      }
    });

  } catch (error) {
    console.error('Error fetching conversation history:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching conversation history'
    });
  }
}));

/**
 * @route GET /api/chat/conversation/:conversationId
 * @desc Get specific conversation details
 * @access Public
 */
router.get('/conversation/:conversationId', asyncHandler(async (req, res) => {
  const { conversationId } = req.params;

  try {
    const conversation = await Conversation.findById(conversationId)
      .populate('userId', 'name location district')
      .lean();

    if (!conversation) {
      return res.status(404).json({
        status: 'error',
        message: 'Conversation not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: { conversation }
    });

  } catch (error) {
    console.error('Error fetching conversation:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching conversation'
    });
  }
}));

/**
 * @route DELETE /api/chat/conversation/:conversationId
 * @desc Delete a conversation
 * @access Public
 */
router.delete('/conversation/:conversationId', asyncHandler(async (req, res) => {
  const { conversationId } = req.params;

  try {
    const conversation = await Conversation.findByIdAndDelete(conversationId);

    if (!conversation) {
      return res.status(404).json({
        status: 'error',
        message: 'Conversation not found'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Conversation deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting conversation:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error deleting conversation'
    });
  }
}));

module.exports = router;