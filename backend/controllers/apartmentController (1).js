const Apartment = require('../models/Apartment');
const Notification = require('../models/Notification');
const User = require('../models/User');

// Create a new apartment listing
exports.createApartment = async (req, res) => {
  try {
    // Validate required fields (e.g., title, location, price)
    const { title, location, price } = req.body;
    if (!title || !location || !price) {
      return res.status(400).json({ message: 'Title, location, and price are required' });
    }

    // Create apartment with data from request body and link to authenticated user
    const apartment = await Apartment.create({
      ...req.body,
      listedBy: req.user._id, // Set listedBy to the authenticated user's ID
    });

    // Send notification to all users (students and agents) except the creator
    const users = await User.find({ _id: { $ne: req.user._id } }); // Exclude the creator
    for (const user of users) {
      const roleMessage = user.role === 'student' ? 'An agent' : 'A student/agent';
      await Notification.create({
        user: user._id,
        message: `${roleMessage} posted a new apartment: ${apartment.title}. Check it out!`,
        link: `/apartment/${apartment._id}`,
        read: false,
      });
    }
    console.log(`📢 Sent notifications to ${users.length} users for new apartment: ${apartment.title}`);

    // Notify the creator (agent or student) about their own listing
    const creatorRole = req.user.role === 'student' ? 'student' : 'agent';
    await Notification.create({
      user: req.user._id,
      message: `You (${creatorRole}) posted a new apartment: ${apartment.title}.`,
      link: `/apartment/${apartment._id}`,
      read: false,
    });

    res.status(201).json(apartment); // Return created apartment with 201 status
  } catch (err) {
    // Handle errors (e.g., validation failures, database issues)
    console.error('Failed to create apartment:', err.message);
    res.status(500).json({ message: 'Failed to create apartment' });
  }
};

// Fetch all apartments, optionally filtered by search query
exports.getAllApartments = async (req, res) => {
  try {
    const { search } = req.query;
    const query = search
      ? {
          $or: [
            { title: { $regex: search, $options: 'i' } },
            { location: { $regex: search, $options: 'i' } },
          ],
        }
      : {};
    const apartments = await Apartment.find(query).populate('listedBy', 'name email');
    res.json(apartments);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch apartments' });
  }
};

// Fetch a single apartment by ID
exports.getApartmentById = async (req, res) => {
  try {
    const apartment = await Apartment.findById(req.params.id).populate('listedBy', 'name email');
    if (!apartment) return res.status(404).json({ message: 'Apartment not found' });
    res.json(apartment);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching apartment' });
  }
};

// Update an existing apartment
exports.updateApartment = async (req, res) => {
  try {
    const apartment = await Apartment.findById(req.params.id);
    if (!apartment) return res.status(404).json({ message: 'Apartment not found' });

    if (apartment.listedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this listing' });
    }

    // Validate updated fields
    const { title, location, price } = req.body;
    if (title) apartment.title = title;
    if (location) apartment.location = location;
    if (price) apartment.price = price;

    await apartment.save();
    res.json(apartment);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update apartment' });
  }
};

// Delete an apartment
exports.deleteApartment = async (req, res) => {
  try {
    const apartment = await Apartment.findById(req.params.id);
    if (!apartment) return res.status(404).json({ message: 'Apartment not found' });

    if (apartment.listedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this listing' });
    }

    await apartment.remove();
    res.json({ message: 'Apartment deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to delete apartment' });
  }
};

// Fetch apartments listed by the authenticated user
exports.getMyApartments = async (req, res) => {
  try {
    const apartments = await Apartment.find({ listedBy: req.user._id }).populate('listedBy', 'name email');
    res.json(apartments);
  } catch (err) {
    console.error('Error fetching user apartments:', err.message);
    res.status(500).json({ message: 'Failed to fetch user apartments' });
  }
};