const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  responseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Response',
    required: true,
  },
  postId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: true,
  },
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    // Never exposed publicly
  },
  reason: {
    type: String,
    required: [true, 'Report reason is required'],
    enum: ['Abuse', 'Spam', 'Harmful advice', 'Inappropriate content', 'Other'],
  },
  status: {
    type: String,
    enum: ['pending', 'resolved', 'ignored'],
    default: 'pending',
  },
  adminNote: {
    type: String,
    default: '',
  },
}, { timestamps: true });

reportSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Report', reportSchema);
