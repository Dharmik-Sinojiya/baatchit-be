const Post = require('../models/Post');
const Response = require('../models/Response');
const Report = require('../models/Report');
const User = require('../models/User');

// GET /api/admin/posts?status=pending
const getPosts = async (req, res) => {
  try {
    const { status = 'pending' } = req.query;
    const posts = await Post.find({ status })
      .sort({ createdAt: -1 })
      .select('-userId'); // Never expose user identity

    res.status(200).json({ success: true, posts, count: posts.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/admin/posts/:id/approve
const approvePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found.' });

    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours from now
    post.status = 'active';
    post.expiresAt = expiresAt;
    await post.save();

    res.status(200).json({
      success: true,
      message: 'Post approved and is now live.',
      post: { id: post._id, status: post.status, expiresAt: post.expiresAt },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/admin/posts/:id/reject
const rejectPost = async (req, res) => {
  try {
    const { note } = req.body;
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found.' });

    post.status = 'rejected';
    post.adminNote = note || '';
    await post.save();

    res.status(200).json({ success: true, message: 'Post rejected.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/admin/reports
const getReports = async (req, res) => {
  try {
    const { status = 'pending' } = req.query;
    const reports = await Report.find({ status })
      .sort({ createdAt: -1 })
      .populate('responseId', 'text isFlagged')
      .populate('postId', 'text category')
      .select('-reportedBy'); // Never expose who reported

    res.status(200).json({ success: true, reports, count: reports.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/admin/responses/:id
const deleteResponse = async (req, res) => {
  try {
    const response = await Response.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true },
      { new: true }
    );
    if (!response) return res.status(404).json({ success: false, message: 'Response not found.' });

    // Resolve any reports for this response
    await Report.updateMany(
      { responseId: req.params.id },
      { status: 'resolved', adminNote: 'Response deleted by admin' }
    );

    // Update post response count
    await Post.findByIdAndUpdate(response.postId, { $inc: { responseCount: -1 } });

    res.status(200).json({ success: true, message: 'Response deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/admin/reports/:id/ignore
const ignoreReport = async (req, res) => {
  try {
    await Report.findByIdAndUpdate(req.params.id, { status: 'ignored' });
    res.status(200).json({ success: true, message: 'Report ignored.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/admin/stats
const getStats = async (req, res) => {
  try {
    const [totalPosts, pendingPosts, activePosts, totalReports, pendingReports, totalUsers] = await Promise.all([
      Post.countDocuments(),
      Post.countDocuments({ status: 'pending' }),
      Post.countDocuments({ status: 'active' }),
      Report.countDocuments(),
      Report.countDocuments({ status: 'pending' }),
      User.countDocuments({ role: 'user' }),
    ]);

    res.status(200).json({
      success: true,
      stats: { totalPosts, pendingPosts, activePosts, totalReports, pendingReports, totalUsers },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getPosts, approvePost, rejectPost, getReports, deleteResponse, ignoreReport, getStats };
