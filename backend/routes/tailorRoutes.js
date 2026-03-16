const express = require('express');
const router = express.Router();
const { getDashboardStats, getCustomers, updateMeasurements } = require('../controllers/tailorController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect); // Require auth for all tailor routes

// Ensure only tailors access these routes
router.use((req, res, next) => {
    if (req.user.role !== 'tailor') return res.status(403).json({ message: 'Tailor access only' });
    next();
});

router.get('/dashboard', getDashboardStats);
router.get('/customers', getCustomers);
router.put('/customer/:id/measurements', updateMeasurements);

module.exports = router;
