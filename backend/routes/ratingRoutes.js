const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/authMiddleware');
const { createRating, getUserRating } = require('../controllers/ratingController');

// POST /api/ratings → create rating for agent
router.post('/', protect, restrictTo('student'), createRating);

// GET /api/ratings/agent/:userId → get all ratings for an agent
router.get('/agent/:userId', protect, getUserRating);

module.exports = router;