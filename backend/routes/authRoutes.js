const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../controllers/authController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

console.log('✅ Auth routes file loaded');

// Existing routes — untouched
router.post('/register', registerUser);
router.post('/login', loginUser);

router.get('/test', (req, res) => {
  console.log('✅ /api/auth/test route hit');
  res.json({ message: 'Auth route is working!' });
});

// 🔐 New protected route for any logged-in user
router.get('/profile', protect, (req, res) => {
  res.json({
    message: 'Welcome to your profile',
    user: req.user,
  });
});

// 🔐 New role-restricted route for agents only
router.get('/agent-dashboard', protect, restrictTo('agent'), (req, res) => {
  res.json({
    message: 'Welcome Agent, this is your dashboard',
    user: req.user,
  });
});

module.exports = router;
