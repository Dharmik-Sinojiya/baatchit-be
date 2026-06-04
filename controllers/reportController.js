const Report = require('../models/Report');
const Response = require('../models/Response');

// POST /api/reports
const createReport = async (req, res) => {
  try {
    const { responseId, postId, reason } = req.body;

    if (!responseId || !postId || !reason) {
      return res.status(400).json({ success: false, message: 'responseId, postId, and reason are required.' });
    }

    const response = await Response.findById(responseId);
    if (!response || response.isDeleted) {
      return res.status(404).json({ success: false, message: 'Response not found.' });
    }

    // Prevent duplicate reports from same user
    const existing = await Report.findOne({ responseId, reportedBy: req.user._id });
    if (existing) {
      return res.status(409).json({ success: false, message: 'You have already reported this response.' });
    }

    const report = await Report.create({
      responseId,
      postId,
      reason,
      reportedBy: req.user._id,
    });

    // Auto-flag the response
    await Response.findByIdAndUpdate(responseId, { isFlagged: true });

    res.status(201).json({
      success: true,
      message: 'Report submitted. Our team will review it.',
      reportId: report._id,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createReport };
