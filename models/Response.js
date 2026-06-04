const mongoose = require('mongoose');

const responseSchema = new mongoose.Schema({
  postId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    // Never exposed publicly
  },
  text: {
    type: String,
    required: [true, 'Response text is required'],
    minlength: [5, 'Response must be at least 5 characters'],
    maxlength: [500, 'Response cannot exceed 500 characters'],
    trim: true,
  },
  isDeleted: {
    type: Boolean,
    default: false,
  },
  isFlagged: {
    type: Boolean,
    default: false,
  },
  // Alias index within the post (User A, User B, etc.)
  aliasIndex: {
    type: Number,
    default: 0,
  },
}, { timestamps: true });

responseSchema.index({ postId: 1, createdAt: 1 });

module.exports = mongoose.model('Response', responseSchema);
