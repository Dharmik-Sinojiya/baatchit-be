const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  text: {
    type: String,
    required: [true, 'Post text is required'],
    minlength: [20, 'Post must be at least 20 characters'],
    maxlength: [1000, 'Post cannot exceed 1000 characters'],
    trim: true,
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Stress', 'Career', 'Relationships', 'Anxiety', 'Family', 'Grief', 'Self-worth', 'Loneliness', 'Other'],
  },
  status: {
    type: String,
    enum: ['pending', 'active', 'rejected', 'expired'],
    default: 'pending',
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    // Never populate this in public responses
  },
  isFlagged: {
    type: Boolean,
    default: false,
  },
  adminNote: {
    type: String,
    default: '',
  },
  expiresAt: {
    type: Date,
    default: null,
  },
  responseCount: {
    type: Number,
    default: 0,
  },
}, { timestamps: true });

// Indexes for performance
postSchema.index({ status: 1, category: 1 });
postSchema.index({ expiresAt: 1 });
postSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Post', postSchema);
