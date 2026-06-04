const express = require('express');
const router = express.Router();
const {
  getPosts, approvePost, rejectPost,
  getReports, deleteResponse, ignoreReport, getStats,
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');
const { validateObjectId, validatePagination } = require('../middleware/validate');

// All admin routes require authentication + admin role
router.use(protect, adminOnly);

router.get('/stats', getStats);
router.get('/posts', validatePagination, getPosts);
router.put('/posts/:id/approve', validateObjectId('id'), approvePost);
router.put('/posts/:id/reject', validateObjectId('id'), rejectPost);
router.get('/reports', validatePagination, getReports);
router.delete('/responses/:id', validateObjectId('id'), deleteResponse);
router.put('/reports/:id/ignore', validateObjectId('id'), ignoreReport);

module.exports = router;
