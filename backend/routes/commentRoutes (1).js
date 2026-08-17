// backend/routes/commentRoutes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const Comment = require('../models/Comment');

// POST: Add comment or reply
router.post('/', protect, async (req, res) => {
  const { apartmentId, text, parentId } = req.body;

  if (!text?.trim()) {
    return res.status(400).json({ msg: 'Comment cannot be empty' });
  }

  try {
    const comment = new Comment({
      apartment: apartmentId,
      student: req.user.role === 'student' ? req.user.id : null,
      agent: req.user.role === 'agent' ? req.user.id : null,
      text: text.trim(),
      parent: parentId || null
    });

    await comment.save();

    const populated = await Comment.findById(comment._id)
      .populate('student', 'name')
      .populate('agent', 'name');

    res.json(populated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Failed to post comment' });
  }
});

// GET: All comments for an apartment (with replies)
router.get('/apartment/:apartmentId', async (req, res) => {
  try {
    const comments = await Comment.find({ apartment: req.params.apartmentId })
      .populate('student', 'name')
      .populate('agent', 'name')
      .sort({ createdAt: 1 });

    // Build tree structure
    const map = {};
    const tree = [];

    comments.forEach(c => {
      const obj = c.toObject();
      obj.replies = [];
      map[c._id] = obj;

      if (!c.parent) {
        tree.push(obj);
      } else if (map[c.parent]) {
        map[c.parent].replies.push(obj);
      }
    });

    res.json(tree);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Failed to load comments' });
  }
});

module.exports = router;