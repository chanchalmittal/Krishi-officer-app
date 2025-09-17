const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  conversationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation',
    required: true
  },
  messageId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  feedbackType: {
    type: String,
    enum: ['positive', 'negative'],
    required: true
  },
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    maxlength: 500
  },
  category: {
    type: String,
    enum: ['accuracy', 'helpfulness', 'language', 'speed', 'other']
  },
  resolved: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes
feedbackSchema.index({ userId: 1 });
feedbackSchema.index({ conversationId: 1 });
feedbackSchema.index({ feedbackType: 1 });
feedbackSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Feedback', feedbackSchema);