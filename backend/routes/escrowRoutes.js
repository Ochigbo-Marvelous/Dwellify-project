const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/authMiddleware');
const {
  createEscrow,
  releaseEscrow,
  cancelEscrow
} = require('../controllers/escrowController');

router.post('/', protect, restrictTo('student'), createEscrow);
router.put('/:id/release', protect, restrictTo('agent'), releaseEscrow);
router.put('/:id/cancel', protect, restrictTo('student'), cancelEscrow);

module.exports = router;
