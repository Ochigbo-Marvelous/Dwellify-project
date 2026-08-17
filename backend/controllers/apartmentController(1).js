//Create listings

const Apartment = require('../models/Apartment');

exports.createApartment = async (req, res) => {
  try {
    const apartment = await Apartment.create({
      ...req.body,
      listedBy: req.user._id, // Automatically link to the logged-in agent
    });
    res.status(201).json(apartment);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create apartment' });
  }
};

//Get all listings

exports.getAllApartments = async (req, res) => {
  try {
    const apartments = await Apartment.find().populate('listedBy', 'name email');
    res.json(apartments);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch apartments' });
  }
};

//Get listings by Id

exports.getApartmentById = async (req, res) => {
  try {
    const apartment = await Apartment.findById(req.params.id).populate('listedBy', 'name email');
    if (!apartment) return res.status(404).json({ message: 'Apartment not found' });
    res.json(apartment);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching apartment' });
  }
};

//Update listings

exports.updateApartment = async (req, res) => {
  try {
    const apartment = await Apartment.findById(req.params.id);
    if (!apartment) return res.status(404).json({ message: 'Apartment not found' });

    if (apartment.listedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this listing' });
    }

    Object.assign(apartment, req.body); // Update fields
    await apartment.save();
    res.json(apartment);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update apartment' });
  }
};

//Delete Listings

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
    console.error(err); // Add this to see the actual error in your terminal
    res.status(500).json({ message: 'Failed to delete apartment' });
  }
};
