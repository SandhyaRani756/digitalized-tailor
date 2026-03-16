const Order = require('../models/Order');

// POST /api/orders
// (Customer places a stitching request OR Tailor creates an order)
exports.createOrder = async (req, res) => {
    try {
        const { tailorId, clothType, price, deliveryDate, specialDesign, customerPhone, customerName } = req.body;
        let customerId = req.user._id;

        // Tailor creating an order for an unregistered customer? 
        // Mongoose customer schema requires name/phone.
        // For MVP, let's assume if role is customer, they create for themselves.
        if (req.user.role === 'customer') {
            const order = await Order.create({
                customerId,
                tailorId,
                clothType,
                deliveryDate,
                specialDesign,
                status: 'Pending'
            });
            return res.status(201).json(order);
        }

        // Tailor creates an order
        else if (req.user.role === 'tailor') {
            if (!req.body.customerId) return res.status(400).json({ message: 'Customer ID required when tailor creates order' });
            const order = await Order.create({
                customerId: req.body.customerId,
                tailorId: req.user._id,
                clothType,
                price,
                deliveryDate,
                status: 'Accepted'
            });
            return res.status(201).json(order);
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/orders
// Get all orders for logged in user (Tailor or Customer)
exports.getOrders = async (req, res) => {
    try {
        const filter = req.user.role === 'tailor' ? { tailorId: req.user._id } : { customerId: req.user._id };
        const orders = await Order.find(filter)
            .populate('customerId', 'name phone')
            .populate('tailorId', 'shopName location phone')
            .sort('-createdAt');
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// PUT /api/orders/:id/status
// Tailor updates order status
exports.updateOrderStatus = async (req, res) => {
    try {
        if (req.user.role !== 'tailor') return res.status(403).json({ message: 'Only tailors can update order status' });

        const { status, price } = req.body;
        const order = await Order.findOne({ _id: req.params.id, tailorId: req.user._id });

        if (!order) return res.status(404).json({ message: 'Order not found' });

        if (status) order.status = status;
        if (price) order.price = price;

        await order.save();
        res.json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
