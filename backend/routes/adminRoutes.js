const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/authMiddleware');
const { getStats, getUsers, banUser, unbanUser } = require('../controllers/adminController');

router.get('/stats', protect, restrictTo('admin'), getStats);
router.get('/users', protect, restrictTo('admin'), getUsers);
router.patch('/users/:id/ban', protect, restrictTo('admin'), banUser);
router.patch('/users/:id/unban', protect, restrictTo('admin'), unbanUser);

module.exports = router;