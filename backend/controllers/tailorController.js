const Tailor = require('../models/Tailor');
const Order = require('../models/Order');
const Customer = require('../models/Customer');

// GET /api/tailor/dashboard
exports.getDashboardStats = async (req, res) => {
    try {
        const tailorId = req.user._id;

        const totalOrders = await Order.countDocuments({ tailorId });
        const pendingOrders = await Order.countDocuments({ tailorId, status: { $in: ['Pending', 'Accepted', 'Stitching'] } });
        const readyOrders = await Order.countDocuments({ tailorId, status: 'Ready' });

        // Aggregate monthly earnings
        const completedOrders = await Order.find({ tailorId, status: 'Delivered' });
        const earnings = completedOrders.reduce((acc, order) => acc + (order.price || 0), 0);

        res.json({
            totalOrders,
            pendingOrders,
            readyOrders,
            monthlyEarnings: earnings // simplifying to total earnings for MVP
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/tailor/customers
exports.getCustomers = async (req, res) => {
    try {
        // For MVP, tailors might just query customers who have orders with them
        const orders = await Order.find({ tailorId: req.user._id }).populate('customerId', 'name phone measurements');

        // Extract unique customers
        const customersMap = new Map();
        orders.forEach(order => {
            if (order.customerId) {
                customersMap.set(order.customerId._id.toString(), order.customerId);
            }
        });

        res.json(Array.from(customersMap.values()));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// PUT /api/tailor/customer/:id/measurements
exports.updateMeasurements = async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.id);
        if (!customer) return res.status(404).json({ message: 'Customer not found' });

        customer.measurements = req.body.measurements;
        await customer.save();

        res.json(customer);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
