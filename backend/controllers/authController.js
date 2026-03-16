const Tailor = require('../models/Tailor');
const Customer = require('../models/Customer');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET || 'supersecretjwtkey_12345', { expiresIn: '30d' });
};

// --- TAILOR AUTH ---
exports.registerTailor = async (req, res) => {
    const { shopName, phone, password, location, coordinates, services, priceRange } = req.body;
    try {
        const existing = await Tailor.findOne({ phone });
        if (existing) return res.status(400).json({ message: 'Tailor already exists with this phone number' });

        const hashedPassword = await bcrypt.hash(password, 10);
        const tailor = await Tailor.create({ shopName, phone, password: hashedPassword, location, coordinates, services, priceRange });

        res.status(201).json({
            _id: tailor._id,
            shopName: tailor.shopName,
            phone: tailor.phone,
            location: tailor.location,
            coordinates: tailor.coordinates,
            token: generateToken(tailor._id, 'tailor')
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.loginTailor = async (req, res) => {
    const { phone, password } = req.body;
    try {
        const tailor = await Tailor.findOne({ phone });
        if (!tailor) return res.status(404).json({ message: 'Tailor not found' });

        const isMatch = await bcrypt.compare(password, tailor.password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

        res.json({
            _id: tailor._id,
            shopName: tailor.shopName,
            phone: tailor.phone,
            location: tailor.location,
            coordinates: tailor.coordinates,
            token: generateToken(tailor._id, 'tailor')
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- CUSTOMER AUTH ---
exports.registerCustomer = async (req, res) => {
    const { name, phone, password, location } = req.body;
    try {
        const existing = await Customer.findOne({ phone });
        if (existing) return res.status(400).json({ message: 'Customer already exists with this phone number' });

        const hashedPassword = await bcrypt.hash(password, 10);
        const customer = await Customer.create({ name, phone, password: hashedPassword, location });

        res.status(201).json({
            _id: customer._id,
            name: customer.name,
            phone: customer.phone,
            location: customer.location,
            token: generateToken(customer._id, 'customer')
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.loginCustomer = async (req, res) => {
    const { phone, password } = req.body;
    try {
        const customer = await Customer.findOne({ phone });
        if (!customer) return res.status(404).json({ message: 'Customer not found' });

        const isMatch = await bcrypt.compare(password, customer.password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

        res.json({
            _id: customer._id,
            name: customer.name,
            phone: customer.phone,
            location: customer.location,
            token: generateToken(customer._id, 'customer')
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
