const mongoose = require('mongoose');

const ApartmentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  price: { type: Number, required: true },
  location: { type: String, required: true },
  description: { type: String },
  images: [{ type: String }],
  listedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sold: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Apartment', ApartmentSchema);