const Response = require('../models/Response');
const Post = require('../models/Post');
const { moderateContent } = require('../utils/moderation');

// Generate anonymous alias (User A, User B, etc.)
const getAlias = (index) => {
  const labels = ['A','B','C','D','E','F','G','H','I','J','K','L','M','N','O','P','Q','R','S','T','U','V','W','X','Y','Z'];
  return `User ${labels[index % labels.length] || index}`;
};

// POST /api/responses
const addResponse = async (req, res) => {
  try {
    const { postId, text } = req.body;

    if (!postId || !text) {
      return res.status(400).json({ success: false, message: 'Post ID and text are required.' });
    }

    const post = await Post.findById(postId);
    if (!post || post.status !== 'active') {
      return res.status(404).json({ success: false, message: 'Post not found or not active.' });
    }

    // Content moderation
    const modResult = moderateContent(text);
    if (!modResult.isAllowed) {
      return res.status(400).json({ success: false, message: modResult.reason });
    }

    // Get existing responses to determine alias index
    const existingResponses = await Response.find({ postId, isDeleted: false }).select('userId aliasIndex');
    
    // Check if this user already responded (assign same alias)
    let aliasIndex;
    const userPrevResponse = existingResponses.find(r => r.userId.toString() === req.user._id.toString());
    if (userPrevResponse) {
      aliasIndex = userPrevResponse.aliasIndex;
    } else {
      aliasIndex = existingResponses.length === 0
        ? 0
        : Math.max(...existingResponses.map(r => r.aliasIndex)) + 1;
    }

    const response = await Response.create({
      postId,
      userId: req.user._id,
      text,
      isFlagged: modResult.isFlagged,
      aliasIndex,
    });

    // Update response count
    await Post.findByIdAndUpdate(postId, { $inc: { responseCount: 1 } });

    res.status(201).json({
      success: true,
      message: 'Response added.',
      response: {
        id: response._id,
        postId: response.postId,
        text: response.text,
        alias: getAlias(aliasIndex),
        createdAt: response.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/responses/:postId
const getResponses = async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);
    if (!post || post.status !== 'active') {
      return res.status(404).json({ success: false, message: 'Post not found.' });
    }

    const responses = await Response.find({
      postId: req.params.postId,
      isDeleted: false,
    })
      .sort({ createdAt: 1 })
      .select('-userId'); // NEVER expose userId

    // Map to anonymous aliases
    const anonymized = responses.map(r => ({
      id: r._id,
      postId: r.postId,
      text: r.text,
      alias: getAlias(r.aliasIndex),
      createdAt: r.createdAt,
      isFlagged: r.isFlagged,
    }));

    res.status(200).json({ success: true, responses: anonymized });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { addResponse, getResponses };
