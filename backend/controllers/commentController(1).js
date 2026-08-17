const Comment = require('../models/Comment');
const Apartment = require('../models/Apartment');

exports.createComment = async (req, res) => {
  try {
    const { apartment, message, parent } = req.body;

    // Validate required fields
    if (!apartment || !message) {
      return res.status(400).json({ message: 'Apartment and message are required' });
    }

    // Check if apartment exists
    const apartmentExists = await Apartment.findById(apartment);
    if (!apartmentExists) {
      return res.status(404).json({ message: 'Apartment not found' });
    }

    // Create the comment
    const comment = await Comment.create({
      apartment,
      user: req.user._id,
      message,
      parent: parent || null
    });

    res.status(201).json(comment);
  } catch (err) {
    console.error('❌ Error posting comment:', err.message);
    res.status(500).json({ message: 'Failed to post comment', error: err.message });
  }
};

exports.getCommentsByApartment = async (req, res) => {
  try {
    const { apartmentId } = req.params;

    const comments = await Comment.find({ apartment: apartmentId })
      .populate('user', 'name role')
      .populate('parent');

    res.json(comments);
  } catch (err) {
    console.error('❌ Error fetching comments:', err.message);
    res.status(500).json({ message: 'Failed to fetch comments', error: err.message });
  }
};
