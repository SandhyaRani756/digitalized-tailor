const express = require('express');
const router = express.Router();
const { getTailors, getTailorById } = require('../controllers/customerController');
const { createReview } = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.use((req, res, next) => {
    if (req.user.role !== 'customer') return res.status(403).json({ message: 'Customer access only' });
    next();
});

router.get('/tailors', getTailors);
router.get('/tailors/:id', getTailorById);

router.post('/reviews', createReview);

module.exports = router;
