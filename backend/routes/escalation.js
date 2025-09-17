const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');

const Escalation = require('../models/Escalation');
const Conversation = require('../models/Conversation');
const { asyncHandler } = require('../utils/asyncHandler');

// Email transporter configuration
const createEmailTransporter = () => {
  return nodemailer.createTransporter({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

/**
 * @route POST /api/escalate
 * @desc Escalate a query to agricultural officers
 * @access Public
 */
router.post('/', asyncHandler(async (req, res) => {
  const {
    message,
    userId,
    userProfile,
    conversationId,
    context = {}
  } = req.body;

  if (!message) {
    return res.status(400).json({
      status: 'error',
      message: 'Message is required for escalation'
    });
  }

  try {
    // Get conversation history if conversationId is provided
    let conversationHistory = [];
    if (conversationId) {
      const conversation = await Conversation.findById(conversationId);
      if (conversation) {
        conversationHistory = conversation.messages.slice(-5).map(msg => ({
          text: msg.text,
          sender: msg.sender,
          timestamp: msg.createdAt
        }));
      }
    }

    // Determine appropriate agricultural officer based on location and crop type
    const assignedOfficer = await getAppropriateOfficer(userProfile);

    // Create escalation record
    const escalation = new Escalation({
      userId: userId || 'anonymous',
      conversationId,
      query: message,
      context: {
        userProfile: {
          name: userProfile?.name,
          location: userProfile?.location,
          district: userProfile?.district,
          crops: userProfile?.crops,
          season: userProfile?.season
        },
        conversationHistory,
        ...context
      },
      escalatedTo: assignedOfficer,
      priority: determinePriority(message, context)
    });

    await escalation.save();

    // Send email notification to agricultural officer
    const emailSent = await sendEscalationEmail(escalation, assignedOfficer);

    // Send WhatsApp notification (if configured)
    const whatsappSent = await sendWhatsAppNotification(escalation, assignedOfficer);

    res.status(200).json({
      status: 'success',
      message: 'Query escalated successfully',
      data: {
        escalationId: escalation._id,
        assignedOfficer: {
          name: assignedOfficer.name,
          department: assignedOfficer.department
        },
        notifications: {
          email: emailSent,
          whatsapp: whatsappSent
        },
        expectedResponse: '24-48 hours'
      }
    });

  } catch (error) {
    console.error('Error escalating query:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error escalating query',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
}));

/**
 * @route GET /api/escalate/status/:escalationId
 * @desc Get escalation status
 * @access Public
 */
router.get('/status/:escalationId', asyncHandler(async (req, res) => {
  const { escalationId } = req.params;

  try {
    const escalation = await Escalation.findById(escalationId)
      .populate('conversationId', 'title')
      .lean();

    if (!escalation) {
      return res.status(404).json({
        status: 'error',
        message: 'Escalation not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: { escalation }
    });

  } catch (error) {
    console.error('Error fetching escalation status:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching escalation status'
    });
  }
}));

/**
 * @route POST /api/escalate/:escalationId/respond
 * @desc Agricultural officer responds to escalated query
 * @access Public (should be protected in production)
 */
router.post('/:escalationId/respond', asyncHandler(async (req, res) => {
  const { escalationId } = req.params;
  const { response, respondedBy } = req.body;

  if (!response || !respondedBy) {
    return res.status(400).json({
      status: 'error',
      message: 'Response text and responder name are required'
    });
  }

  try {
    const escalation = await Escalation.findById(escalationId);

    if (!escalation) {
      return res.status(404).json({
        status: 'error',
        message: 'Escalation not found'
      });
    }

    // Update escalation with response
    escalation.status = 'resolved';
    escalation.response = {
      text: response,
      respondedBy,
      respondedAt: new Date()
    };

    await escalation.save();

    // Send response notification to user (if email/phone available)
    await sendResponseNotification(escalation);

    res.status(200).json({
      status: 'success',
      message: 'Response submitted successfully',
      data: { escalation }
    });

  } catch (error) {
    console.error('Error submitting response:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error submitting response'
    });
  }
}));

/**
 * @route GET /api/escalate/dashboard
 * @desc Dashboard for agricultural officers
 * @access Public (should be protected in production)
 */
router.get('/dashboard', asyncHandler(async (req, res) => {
  const { department, status = 'pending', limit = 20 } = req.query;

  try {
    const query = {};
    
    if (status !== 'all') {
      query.status = status;
    }
    
    if (department) {
      query['escalatedTo.department'] = department;
    }

    const escalations = await Escalation.find(query)
      .sort({ priority: -1, createdAt: -1 })
      .limit(parseInt(limit))
      .populate('conversationId', 'title')
      .lean();

    // Get statistics
    const stats = await Escalation.aggregate([
      { $match: department ? { 'escalatedTo.department': department } : {} },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const priorityStats = await Escalation.aggregate([
      { $match: department ? { 'escalatedTo.department': department } : {} },
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        escalations,
        stats: {
          byStatus: stats.reduce((acc, item) => {
            acc[item._id] = item.count;
            return acc;
          }, {}),
          byPriority: priorityStats.reduce((acc, item) => {
            acc[item._id] = item.count;
            return acc;
          }, {})
        }
      }
    });

  } catch (error) {
    console.error('Error fetching escalation dashboard:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching dashboard data'
    });
  }
}));

// Helper Functions

/**
 * Determine appropriate agricultural officer based on user profile
 */
async function getAppropriateOfficer(userProfile) {
  // In a real implementation, this would query a database of officers
  // For now, returning based on district and crop type
  
  const officers = {
    'Thiruvananthapuram': {
      name: 'Dr. Raju Kumar',
      email: 'raju.kumar@agriculture.kerala.gov.in',
      phone: '+919876543210',
      department: 'District Agriculture Office, Thiruvananthapuram'
    },
    'Kollam': {
      name: 'Sunitha Devi',
      email: 'sunitha.devi@agriculture.kerala.gov.in',
      phone: '+919876543211',
      department: 'District Agriculture Office, Kollam'
    },
    'Ernakulam': {
      name: 'Dr. Mohan Pillai',
      email: 'mohan.pillai@agriculture.kerala.gov.in',
      phone: '+919876543212',
      department: 'District Agriculture Office, Ernakulam'
    }
  };

  const district = userProfile?.district;
  const officer = officers[district] || officers['Thiruvananthapuram']; // Default

  return officer;
}

/**
 * Determine priority based on query content and context
 */
function determinePriority(message, context) {
  const urgentKeywords = ['disease', 'dying', 'urgent', 'emergency', 'immediate'];
  const highKeywords = ['pest', 'damage', 'problem', 'infestation', 'infection'];
  
  const messageText = message.toLowerCase();
  
  if (urgentKeywords.some(keyword => messageText.includes(keyword))) {
    return 'urgent';
  }
  
  if (highKeywords.some(keyword => messageText.includes(keyword))) {
    return 'high';
  }
  
  // Check if image analysis indicates disease
  if (context.imageAnalysis?.detectedDisease) {
    return 'high';
  }
  
  return 'medium';
}

/**
 * Send escalation email to agricultural officer
 */
async function sendEscalationEmail(escalation, officer) {
  try {
    const transporter = createEmailTransporter();
    
    const emailContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #28a745;">Agricultural Officer - New Escalation</h2>
      
      <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3>Farmer Information:</h3>
        <p><strong>Name:</strong> ${escalation.context.userProfile.name}</p>
        <p><strong>Location:</strong> ${escalation.context.userProfile.location}, ${escalation.context.userProfile.district}</p>
        <p><strong>Crops:</strong> ${escalation.context.userProfile.crops?.join(', ') || 'Not provided'}</p>
        <p><strong>Season:</strong> ${escalation.context.userProfile.season || 'Not provided'}</p>
      </div>
      
      <div style="background: #fff3cd; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ffc107;">
        <h3>Query:</h3>
        <p style="font-size: 16px; line-height: 1.6;">${escalation.query}</p>
      </div>
      
      <div style="background: #d1ecf1; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3>Previous Conversations:</h3>
        ${escalation.context.conversationHistory.map(msg => 
          `<p><strong>${msg.sender === 'user' ? 'Farmer' : 'AI'}:</strong> ${msg.text}</p>`
        ).join('')}
      </div>
      
      <div style="text-align: center; margin: 30px 0;">
        <p style="font-size: 14px; color: #666;">
          Please respond within 24-48 hours<br>
          Escalation ID: ${escalation._id}
        </p>
      </div>
    </div>`;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: officer.email,
      subject: `🌾 Agricultural Officer - New Escalation (${escalation.priority.toUpperCase()})`,
      html: emailContent
    });

    return true;
  } catch (error) {
    console.error('Error sending escalation email:', error);
    return false;
  }
}

/**
 * Send WhatsApp notification (placeholder - would integrate with WhatsApp Business API)
 */
async function sendWhatsAppNotification(escalation, officer) {
  try {
    // This would integrate with WhatsApp Business API
    // For now, just logging the notification
    console.log(`WhatsApp notification would be sent to ${officer.phone} for escalation ${escalation._id}`);
    return true;
  } catch (error) {
    console.error('Error sending WhatsApp notification:', error);
    return false;
  }
}

/**
 * Send response notification to user
 */
async function sendResponseNotification(escalation) {
  try {
    // This would send email/SMS to the user about the response
    console.log(`Response notification for escalation ${escalation._id}`);
    return true;
  } catch (error) {
    console.error('Error sending response notification:', error);
    return false;
  }
}

module.exports = router;