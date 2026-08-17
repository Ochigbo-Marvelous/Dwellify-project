const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/authMiddleware');
const Apartment = require('../models/Apartment');
const multer = require('multer');
const path = require('path');

// Multer setup for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads');
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// Get all unsold apartments with optional location filter
router.get('/', async (req, res) => {
  try {
    const { location } = req.query;
    const query = { sold: false };
    if (location) query.location = new RegExp(location, 'i');
    const apartments = await Apartment.find(query).populate('listedBy', 'name');
    console.log(`GET /api/apartments - Fetched ${apartments.length} apartments`);
    res.json(apartments);
  } catch (err) {
    console.error('Error fetching apartments:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create apartment (agents only)
router.post('/', protect, restrictTo('agent'), upload.array('images'), async (req, res) => {
  try {
    console.log('POST /api/apartments - Body:', req.body, 'Files:', req.files?.length);
    const { title, price, location, description } = req.body;
    if (!title || !price || !location) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    const images = req.files ? req.files.map(file => `/uploads/${file.filename}`) : [];
    const apartment = await Apartment.create({
      title,
      price: Number(price),
      location,
      description: description || '',
      listedBy: req.user._id,
      images,
      sold: false
    });
    console.log('Apartment created:', apartment._id);
    res.status(201).json(apartment);
  } catch (err) {
    console.error('Error creating apartment:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update apartment 
router.put('/:id', protect, restrictTo('agent'), upload.array('images'), async (req, res) => {
  try {
    const { title, price, location, description } = req.body;
    const apartment = await Apartment.findOne({ _id: req.params.id, listedBy: req.user._id });
    if (!apartment) return res.status(404).json({ message: 'Apartment not found or not authorized' });

    if (title) apartment.title = title;
    if (price) apartment.price = Number(price);
    if (location) apartment.location = location;
    if (description !== undefined) apartment.description = description;
    if (req.files && req.files.length > 0) {
      apartment.images = req.files.map(file => `/uploads/${file.filename}`);
    }
    await apartment.save();
    console.log(`Apartment updated: ${req.params.id}`);
    res.json(apartment);
  } catch (err) {
    console.error('Error updating apartment:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete apartment 
router.delete('/:id', protect, restrictTo('agent'), async (req, res) => {
  try {
    const apartment = await Apartment.findOneAndDelete({ _id: req.params.id, listedBy: req.user._id });
    if (!apartment) return res.status(404).json({ message: 'Apartment not found or not authorized' });
    console.log(`Apartment deleted: ${req.params.id}`);
    res.json({ message: 'Apartment deleted successfully' });
  } catch (err) {
    console.error('Error deleting apartment:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single apartment – supports ?populate=listedBy
router.get('/:id', async (req, res) => {
  try {
    const { populate } = req.query;
    let query = Apartment.findById(req.params.id);

    // Always populate listedBy.name for frontend
    query = query.populate('listedBy', 'name');

    // Extra populate if requested (used by escrow)
    if (populate?.includes('listedBy')) {
      query = query.populate('listedBy', 'name _id'); // include _id for notification
    }

    const apartment = await query;
    if (!apartment) {
      console.log(`GET /api/apartments/${req.params.id} - Not found`);
      return res.status(404).json({ message: 'Apartment not found' });
    }

    console.log(`GET /api/apartments/${req.params.id} - Success`);
    res.json(apartment);
  } catch (err) {
    console.error('Error fetching apartment:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Mark apartment as sold
router.patch('/:id/sold', protect, restrictTo('agent'), async (req, res) => {
  try {
    const apartment = await Apartment.findOne({ _id: req.params.id, listedBy: req.user._id });
    if (!apartment) return res.status(404).json({ message: 'Apartment not found or not authorized' });

    apartment.sold = true;
    await apartment.save();
    console.log(`Apartment marked sold: ${req.params.id}`);
    res.json({ message: 'Apartment marked as sold' });
  } catch (err) {
    console.error('Error marking apartment as sold:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;