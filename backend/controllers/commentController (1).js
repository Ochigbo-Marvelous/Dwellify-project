const Comment = require('../models/Comment');
const Apartment = require('../models/Apartment');

exports.createComment = async (req, res) => {
  try {
    const { text, apartmentId, parentId } = req.body;
    const user = req.user;

    const apartment = await Apartment.findById(apartmentId);
    if (!apartment) return res.status(404).json({ msg: 'Apartment not found' });

    const commentData = {
      text,
      apartment: apartmentId,
      parent: parentId || null
    };

    if (user.role === 'student') {
      commentData.student = user.id;
    } else if (user.role === 'agent') {
      commentData.agent = user.id;
    } else {
      return res.status(403).json({ msg: 'Invalid user role' });
    }

    const comment = await Comment.create(commentData);

    if (parentId) {
      await Comment.findByIdAndUpdate(parentId, { $push: { replies: comment._id } });
    }

    const populated = await Comment.findById(comment._id)
      .populate('student', 'name')
      .populate('agent', 'name')
      .populate({
        path: 'replies',
        populate: [
          { path: 'student', select: 'name' },
          { path: 'agent', select: 'name' }
        ]
      });

    res.status(201).json(populated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
};

exports.getCommentsByApartment = async (req, res) => {
  try {
    const { apartmentId } = req.params;
    const comments = await Comment.find({ apartment: apartmentId, parent: null })
      .sort({ createdAt: -1 })
      .populate('student', 'name')
      .populate('agent', 'name')
      .populate({
        path: 'replies',
        populate: [
          { path: 'student', select: 'name' },
          { path: 'agent', select: 'name' }
        ]
      });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};