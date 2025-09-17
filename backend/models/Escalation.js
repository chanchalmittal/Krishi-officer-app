const mongoose = require('mongoose');

const escalationSchema = new mongoose.Schema({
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
  query: {
    type: String,
    required: true
  },
  context: {
    userProfile: {
      name: String,
      location: String,
      district: String,
      crops: [String],
      season: String
    },
    conversationHistory: [{
      text: String,
      sender: String,
      timestamp: Date
    }],
    imageUrls: [String]
  },
  escalatedTo: {
    email: String,
    phone: String,
    name: String,
    department: String
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'resolved', 'closed'],
    default: 'pending'
  },
  response: {
    text: String,
    respondedBy: String,
    respondedAt: Date
  },
  followUp: {
    required: Boolean,
    scheduledDate: Date,
    completed: Boolean
  }
}, {
  timestamps: true
});

// Indexes
escalationSchema.index({ userId: 1 });
escalationSchema.index({ status: 1 });
escalationSchema.index({ priority: 1 });
escalationSchema.index({ createdAt: -1 });
escalationSchema.index({ 'escalatedTo.department': 1 });

module.exports = mongoose.model('Escalation', escalationSchema);