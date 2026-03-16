const Tailor = require('../models/Tailor');

// GET /api/customer/tailors
// Get all tailors (can be filtered by location later)
exports.getTailors = async (req, res) => {
    try {
        const tailors = await Tailor.find().select('-password');
        res.json(tailors);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/customer/tailors/:id
// Get a specific tailor profile
exports.getTailorById = async (req, res) => {
    try {
        const tailor = await Tailor.findById(req.params.id).select('-password');
        if (!tailor) return res.status(404).json({ message: 'Tailor not found' });
        res.json(tailor);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
