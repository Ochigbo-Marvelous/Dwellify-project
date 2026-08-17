const Escrow = require('../models/Escrow');
const Apartment = require('../models/Apartment');

exports.createEscrow = async (req, res) => {
  try {
    const { apartment, amount } = req.body;

    // Validate input
    if (!apartment || !amount) {
      return res.status(400).json({ message: 'Apartment and amount are required' });
    }

    // Check if apartment exists
    const listing = await Apartment.findById(apartment);
    if (!listing) {
      return res.status(404).json({ message: 'Apartment not found' });
    }

    // Calculate commission and agent payout
    const commission = Math.round(amount * 0.10);
    const agentReceives = amount - commission;

    // Create escrow record
    const escrow = await Escrow.create({
      apartment,
      student: req.user._id,
      agent: listing.listedBy,
      amount,
      commission,
      agentReceives
    });

    res.status(201).json({
      message: 'Escrow created successfully',
      escrow
    });
  } catch (err) {
    console.error('❌ Error creating escrow:', err.message);
    res.status(500).json({ message: 'Failed to create escrow', error: err.message });
  }
};

exports.releaseEscrow = async (req, res) => {
  try {
    const escrow = await Escrow.findById(req.params.id);
    if (!escrow) {
      return res.status(404).json({ message: 'Escrow not found' });
    }

    // Check if agent is authorized
    if (escrow.agent.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to release funds' });
    }

    // Update status
    escrow.status = 'released';
    await escrow.save();

    res.json({
      message: 'Funds released successfully',
      agentReceives: escrow.agentReceives,
      commission: escrow.commission
    });
  } catch (err) {
    console.error('❌ Error releasing escrow:', err.message);
    res.status(500).json({ message: 'Failed to release escrow', error: err.message });
  }
};

exports.cancelEscrow = async (req, res) => {
  try {
    const escrow = await Escrow.findById(req.params.id);
    if (!escrow) {
      return res.status(404).json({ message: 'Escrow not found' });
    }

    // Check if student is authorized
    if (escrow.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to cancel escrow' });
    }

    // Update status
    escrow.status = 'cancelled';
    await escrow.save();

    res.json({ message: 'Escrow cancelled successfully' });
  } catch (err) {
    console.error('❌ Error cancelling escrow:', err.message);
    res.status(500).json({ message: 'Failed to cancel escrow', error: err.message });
  }
};

exports.getEscrowRecords = async (req, res) => {
  try {
    const records = await Escrow.find({ student: req.user._id }).populate('apartment');
    res.json(records.map(record => ({
      apartmentTitle: record.apartment.title,
      status: record.status,
      amount: record.amount,
      releaseDate: record.createdAt // or use a separate releaseDate field if you have one
    })));
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch escrow records' });
  }
};
