const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/authMiddleware');
const Escrow = require('../models/Escrow');
const Apartment = require('../models/Apartment');
const Notification = require('../models/Notification');

// GET: Student views their escrow records
router.get('/', protect, restrictTo('student'), async (req, res) => {
  try {
    const records = await Escrow.find({ user: req.user._id })
      .populate('apartmentId', 'title')
      .sort({ createdAt: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST: Student creates escrow
router.post('/', protect, restrictTo('student'), async (req, res) => {
  try {
    const { apartmentId, amount, apartmentTitle } = req.body;
    const apartment = await Apartment.findById(apartmentId).populate('listedBy', 'name _id');
    if (!apartment) return res.status(404).json({ message: 'Apartment not found' });

    const escrow = await Escrow.create({
      user: req.user._id,
      agentId: apartment.listedBy._id,
      apartmentId,
      apartmentTitle,
      amount,
      status: 'pending'
    });

    await Notification.create({
      user: apartment.listedBy._id,
      message: `Escrow payment of ${formatPrice(amount)} for "${apartmentTitle}" pending your confirmation`,
      link: `/student/apartment.html?id=${apartmentId}`, // Fixed to valid URL
      read: false
    });

    res.status(201).json(escrow);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /:id/release - Student releases escrow
router.post('/:id/release', protect, restrictTo('student'), async (req, res) => {
  try {
    const escrow = await Escrow.findOne({ _id: req.params.id, user: req.user._id });
    if (!escrow) return res.status(404).json({ message: 'Escrow not found' });
    if (escrow.status !== 'pending') return res.status(400).json({ message: 'Already processed' });

    escrow.status = 'released';
    await escrow.save();

    res.json({ message: 'Escrow released successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /confirm/:id - Agent confirms escrow
router.post('/confirm/:id', protect, restrictTo('agent'), async (req, res) => {
  try {
    const escrow = await Escrow.findOne({ _id: req.params.id, agentId: req.user._id });
    if (!escrow) return res.status(404).json({ message: 'Escrow not found or not authorized' });
    if (escrow.status !== 'pending') return res.status(400).json({ message: 'Already processed' });

    escrow.status = 'confirmed';
    await escrow.save();

    await Notification.create({
      user: escrow.user,
      message: `Agent confirmed escrow for "${escrow.apartmentTitle}". Proceed with inspection.`,
      link: `/student/apartment.html?id=${escrow.apartmentId}`, // Fixed to valid URL
      read: false
    });

    res.json({ message: 'Escrow confirmed' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

function formatPrice(amount) {
  return `₦${Number(amount).toLocaleString('en-NG')}`;
}

module.exports = router;