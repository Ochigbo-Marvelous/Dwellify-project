const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
    trim: true
  },
  apartment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Apartment',
    required: true
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false  // ← WAS TRUE → NOW OPTIONAL
  },
  agent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false  // ← WAS MISSING → NOW ADDED
  },
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment',
    default: null
  },
  replies: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment'
  }]
}, {
  timestamps: true
});

// Virtual to get author (student or agent)
commentSchema.virtual('author').get(function() {
  return this.student || this.agent;
});

// Ensure only one of student or agent is set
commentSchema.pre('validate', function(next) {
  if (!this.student && !this.agent) {
    this.invalidate('author', 'Either student or agent is required');
  }
  if (this.student && this.agent) {
    this.invalidate('author', 'Cannot have both student and agent');
  }
  next();
});

module.exports = mongoose.model('Comment', commentSchema);