const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    type: String,
    required: true,
    trim: true
  },
  district: {
    type: String,
    required: true,
    trim: true
  },
  phoneNumber: {
    type: String,
    trim: true
  },
  farmSize: {
    type: Number,
    min: 0
  },
  crops: [{
    type: String,
    trim: true
  }],
  season: {
    type: String,
    enum: ['വിരിപ്പ്', 'കാർക്കിടകം', 'മുണ്ടകൻ'],
    trim: true
  },
  experience: {
    type: String,
    enum: ['പുതിയ', 'തുടക്കക്കാരൻ', 'ഇടത്തരം', 'പരിചയസമ്പന്നൻ'],
    trim: true
  },
  preferredLanguage: {
    type: String,
    default: 'malayalam',
    enum: ['malayalam', 'english']
  },
  profileCompleted: {
    type: Boolean,
    default: false
  },
  lastActive: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for efficient querying
userSchema.index({ district: 1, location: 1 });
userSchema.index({ crops: 1 });

module.exports = mongoose.model('User', userSchema);