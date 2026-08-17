const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { studentOnly } = require('../middleware/role');
const User = require('../models/User');
const Saved = require('../models/Saved');
const Escrow = require('../models/Escrow');
const Rating = require('../models/Rating');
const Apartment = require('../models/Apartment');
const Comment = require('../models/Comment'); // ADD THIS LINE

// ── PROFILE UPDATE ─────────────────────────────────────
router.put('/profile', protect, async (req, res) => {
  const { name, email, username, phone } = req.body;
  try {
    const updates = {};
    if (name) updates.name = name;
    if (email) updates.email = email;
    if (username) updates.username = username;
    if (phone) updates.phone = phone;

    const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true }).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ msg: 'Update failed' });
  }
});

// ── SAVED LISTINGS ─────────────────────────────────────
router.get('/saved', protect, studentOnly, async (req, res) => {
  try {
    const saved = await Saved.find({ student: req.user.id }).populate({
      path: 'apartment',
      populate: { path: 'listedBy', select: 'name username' }
    });
    res.json(saved);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.post('/saved', protect, studentOnly, async (req, res) => {
  const { apartmentId } = req.body;
  try {
    const exists = await Saved.findOne({ student: req.user.id, apartment: apartmentId });
    if (exists) return res.status(400).json({ msg: 'Already saved' });
    const saved = new Saved({ student: req.user.id, apartment: apartmentId });
    await saved.save();
    res.json(saved);
  } catch (err) {
    res.status(500).json({ msg: 'Save failed' });
  }
});

router.delete('/saved/:id', protect, studentOnly, async (req, res) => {
  try {
    const saved = await Saved.findOneAndDelete({
      _id: req.params.id,
      student: req.user.id
    });
    if (!saved) return res.status(404).json({ msg: 'Not found or unauthorized' });
    res.json({ msg: 'Removed' });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// ── ESCROW - FIXED TO WORK WITH YOUR FRONTEND ─────────────────
router.get('/escrow', protect, async (req, res) => {
  try {
    const query = req.user.role === 'student'
      ? { student: req.user.id }
      : { agent: req.user.id };
    const history = await Escrow.find(query)
      .populate('apartment', 'title')
      .sort({ createdAt: -1 });
    res.json(history);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.post('/escrow', protect, studentOnly, async (req, res) => {
  const { apartment, amount, apartmentTitle } = req.body;
  try {
    const apartmentDoc = await Apartment.findById(apartment);
    if (!apartmentDoc) return res.status(404).json({ msg: 'Apartment not found' });

    const escrow = new Escrow({
      student: req.user.id,
      agent: apartmentDoc.listedBy,
      apartment: apartment,
      apartmentTitle: apartmentTitle || apartmentDoc.title,
      amount: Number(amount),
      status: 'pending'
    });
    await escrow.save();
    res.status(201).json(escrow);
  } catch (err) {
    console.error('Escrow error:', err);
    res.status(500).json({ msg: 'Escrow creation failed' });
  }
});

// ── AGENT SEARCH - 100% FIXED ─────────────────────────────
router.get('/users/username/:username', protect, async (req, res) => {
  try {
    const user = await User.findOne({ 
      username: new RegExp('^' + req.params.username + '$', 'i'),
      role: 'agent' 
    }).select('name username _id');
    if (!user) return res.status(404).json({ msg: 'Agent not found' });
    res.json(user);
  } catch (err) {
    console.error('Agent search error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// ── RATINGS ───────────────────────────────────────────────
router.get('/ratings/agent/:agentId', async (req, res) => {
  try {
    const ratings = await Rating.find({ agent: req.params.agentId })
      .populate('student', 'name')
      .sort({ createdAt: -1 });
    res.json(ratings);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.post('/ratings', protect, studentOnly, async (req, res) => {
  const { agentId, stars, comment } = req.body;
  try {
    const exists = await Rating.findOne({ student: req.user.id, agent: agentId });
    if (exists) return res.status(400).json({ msg: 'Already rated' });

    const rating = new Rating({ student: req.user.id, agent: agentId, stars, comment });
    await rating.save();
    res.json(rating);
  } catch (err) {
    res.status(500).json({ msg: 'Rating failed' });
  }
});

// ── COMMENTS WITH REPLIES (FOR AGENT DASHBOARD) ───────────
router.get('/comments/apartment/:apartmentId', async (req, res) => {
  try {
    const comments = await Comment.find({ apartment: req.params.apartmentId })
      .populate('student', 'name')
      .populate('agent', 'name')
      .populate('replies.student', 'name')
      .populate('replies.agent', 'name')
      .sort({ createdAt: -1 });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;