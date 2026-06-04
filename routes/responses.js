const express = require('express');
const router = express.Router();
const { addResponse, getResponses } = require('../controllers/responseController');
const { protect } = require('../middleware/auth');
const { validateObjectId } = require('../middleware/validate');

router.post('/', protect, addResponse);
router.get('/:postId', protect, validateObjectId('postId'), getResponses);

module.exports = router;
