const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false,
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
  },
  preferredCategories: {
    type: [String],
    enum: ['Stress', 'Career', 'Relationships', 'Anxiety', 'Family', 'Grief', 'Self-worth', 'Loneliness', 'Other'],
    default: ['Stress', 'Anxiety', 'Relationships'],
  },
  lastPostDate: {
    type: Date,
    default: null,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Never expose password or identity
userSchema.methods.toPublicJSON = function () {
  return {
    id: this._id,
    role: this.role,
    preferredCategories: this.preferredCategories,
  };
};

module.exports = mongoose.model('User', userSchema);
