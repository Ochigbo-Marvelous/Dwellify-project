const Rating = require('../models/Rating');

exports.createRating = async (req, res) => {
  try {
    const { agentId, stars, comment } = req.body;
    const studentId = req.user._id; // from JWT token

    // Prevent duplicate rating
    const existing = await Rating.findOne({ student: studentId, agent: agentId });
    if (existing) {
      return res.status(400).json({ message: 'You have already rated this agent' });
    }

    const rating = await Rating.create({
      student: studentId,
      agent: agentId,
      stars,
      comment
    });

    await rating.populate('student', 'name');

    res.status(201).json(rating);
  } catch (err) {
    console.error('Error creating rating:', err.message);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getUserRating = async (req, res) => {
  try {
    const ratings = await Rating.find({ agent: req.params.userId })
      .populate('student', 'name')
      .sort({ createdAt: -1 });

    res.json(ratings);
  } catch (err) {
    console.error('Error fetching ratings:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};