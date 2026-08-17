const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  forgotPassword,
  resetPassword,
  getMe,
} = require('../controllers/authController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

console.log('Auth routes file loaded');

// Auth routes
router.post('/register', registerUser);
router.post('/login', loginUser);

// Password reset routes
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);

// Get logged-in user's profile (for dashboard)
router.get('/me', protect, getMe); // This line was causing the crash if `protect` was broken

// Test route
router.get('/test', (req, res) => {
  console.log('/api/auth/test route hit');
  res.json({ message: 'Auth route is working!' });
});

// Protected profile route
router.get('/profile', protect, (req, res) => {
  res.json({
    message: 'Welcome to your profile',
    user: req.user,
  });
});

// Agent-only dashboard
router.get('/agent-dashboard', protect, restrictTo('agent'), (req, res) => {
  res.json({
    message: 'Welcome Agent, this is your dashboard',
    user: req.user,
  });
});

module.exports = router;