const mongoose = require('mongoose');

const SavedSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  apartment: { type: mongoose.Schema.Types.ObjectId, ref: 'Apartment', required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Saved', SavedSchema);