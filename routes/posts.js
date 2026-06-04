const express = require('express');
const router = express.Router();
const { createPost, getFeed, getPost, getMyPosts } = require('../controllers/postController');
const { protect } = require('../middleware/auth');
const { validateObjectId, sanitizeBody } = require('../middleware/validate');

router.get('/feed', protect, getFeed);
router.get('/my', protect, getMyPosts);
router.get('/:id', protect, validateObjectId('id'), getPost);
router.post('/', protect, createPost);

module.exports = router;
