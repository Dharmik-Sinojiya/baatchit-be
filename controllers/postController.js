const Post = require('../models/Post');
const User = require('../models/User');
const { moderateContent } = require('../utils/moderation');

// POST /api/posts
const createPost = async (req, res) => {
  try {
    const { text, category } = req.body;

    if (!text || !category) {
      return res.status(400).json({ success: false, message: 'Text and category are required.' });
    }

    // 1 post per 24 hours enforcement
    const user = await User.findById(req.user._id);
    if (user.lastPostDate) {
      const hoursSince = (Date.now() - new Date(user.lastPostDate).getTime()) / (1000 * 60 * 60);
      if (hoursSince < 24) {
        const hoursLeft = Math.ceil(24 - hoursSince);
        return res.status(429).json({
          success: false,
          message: `You can post again in ${hoursLeft} hour(s). One post per 24 hours.`,
        });
      }
    }

    // Content moderation
    const modResult = moderateContent(text);
    if (!modResult.isAllowed) {
      return res.status(400).json({ success: false, message: modResult.reason });
    }

    const post = await Post.create({
      text,
      category,
      userId: req.user._id,
      isFlagged: modResult.isFlagged,
      status: 'pending',
    });

    // Update user's last post date
    await User.findByIdAndUpdate(req.user._id, { lastPostDate: new Date() });

    res.status(201).json({
      success: true,
      message: 'Post submitted for review. It will appear once approved.',
      post: {
        id: post._id,
        text: post.text,
        category: post.category,
        status: post.status,
        createdAt: post.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/posts/feed
const getFeed = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const categories = user.preferredCategories?.length > 0
      ? user.preferredCategories
      : ['Stress', 'Anxiety', 'Relationships', 'Career', 'Family', 'Grief', 'Self-worth', 'Loneliness', 'Other'];

    const posts = await Post.find({
      status: 'active',
      category: { $in: categories },
      expiresAt: { $gt: new Date() },
    })
      .sort({ createdAt: -1 })
      .select('-userId') // NEVER expose userId
      .limit(50);

    res.status(200).json({ success: true, posts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/posts/:id
const getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).select('-userId');
    if (!post || post.status !== 'active') {
      return res.status(404).json({ success: false, message: 'Post not found or not active.' });
    }
    res.status(200).json({ success: true, post });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/posts/my
const getMyPosts = async (req, res) => {
  try {
    const posts = await Post.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .select('-userId');

    res.status(200).json({ success: true, posts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createPost, getFeed, getPost, getMyPosts };
