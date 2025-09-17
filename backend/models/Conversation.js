const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true
  },
  sender: {
    type: String,
    required: true,
    enum: ['user', 'bot']
  },
  messageType: {
    type: String,
    enum: ['text', 'image', 'voice'],
    default: 'text'
  },
  imageUrl: {
    type: String
  },
  audioUrl: {
    type: String
  },
  metadata: {
    confidence: Number,
    processingTime: Number,
    aiModel: String,
    imageAnalysis: {
      detectedDisease: String,
      confidence: Number,
      recommendations: [String]
    }
  }
}, {
  timestamps: true
});

const conversationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    default: 'New Conversation'
  },
  messages: [messageSchema],
  status: {
    type: String,
    enum: ['active', 'escalated', 'resolved'],
    default: 'active'
  },
  escalatedTo: {
    type: String // Agricultural officer email/contact
  },
  tags: [{
    type: String,
    trim: true
  }],
  context: {
    location: String,
    crops: [String],
    season: String,
    lastWeatherUpdate: Date
  },
  lastActivity: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for efficient querying
conversationSchema.index({ userId: 1, lastActivity: -1 });
conversationSchema.index({ status: 1 });
conversationSchema.index({ tags: 1 });

// Update lastActivity on message addition
conversationSchema.pre('save', function(next) {
  if (this.isModified('messages')) {
    this.lastActivity = new Date();
  }
  next();
});

module.exports = mongoose.model('Conversation', conversationSchema);