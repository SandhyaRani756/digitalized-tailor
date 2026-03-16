const jwt = require('jsonwebtoken');
const Tailor = require('../models/Tailor');
const Customer = require('../models/Customer');

const protect = async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretjwtkey_12345');

            if (decoded.role === 'tailor') {
                req.user = await Tailor.findById(decoded.id).select('-password');
            } else if (decoded.role === 'customer') {
                req.user = await Customer.findById(decoded.id).select('-password');
            }

            if (!req.user) {
                return res.status(401).json({ message: 'Not authorized, user not found' });
            }

            req.user.role = decoded.role; // attach role for further verification
            next();
        } catch (error) {
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    } else {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

module.exports = { protect };
