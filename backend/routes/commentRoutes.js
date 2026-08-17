const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  createComment,
  getCommentsByApartment
} = require('../controllers/commentController');

router.post('/', protect, createComment);
router.get('/:apartmentId', getCommentsByApartment);

module.exports = router;
