const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/authMiddleware');
const {
  createApartment,
  getAllApartments,
  getApartmentById,
  updateApartment,
  deleteApartment
} = require('../controllers/apartmentController');

router.get('/', getAllApartments);
router.get('/:id', getApartmentById);
router.post('/', protect, restrictTo('agent'), createApartment);
router.put('/:id', protect, restrictTo('agent'), updateApartment);
router.delete('/:id', protect, restrictTo('agent'), deleteApartment);

module.exports = router;
