const User = require('../models/User');
const Apartment = require('../models/Apartment');

exports.getStats = async (req, res) => {
  try {
    const userCount = await User.countDocuments();
    const apartmentCount = await Apartment.countDocuments();
    res.json({ users: userCount, apartments: apartmentCount });
  } catch (err) {
    console.error('Error fetching stats:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select('name email role isBanned');
    res.json(users);
  } catch (err) {
    console.error('Error fetching users:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.banUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.isBanned = true;
    await user.save();
    res.json({ message: 'User banned' });
  } catch (err) {
    console.error('Error banning user:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.unbanUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.isBanned = false;
    await user.save();
    res.json({ message: 'User unbanned' });
  } catch (err) {
    console.error('Error unbanning user:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};