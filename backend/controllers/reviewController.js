const Review = require('../models/Review');
const Tailor = require('../models/Tailor');
const Order = require('../models/Order');

// POST /api/customer/reviews
exports.createReview = async (req, res) => {
    const { tailorId, orderId, rating, comment } = req.body;
    const customerId = req.user.id;

    if (!rating || rating < 1 || rating > 5) {
        return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    try {
        // Verify order exists, belongs to user, is delivered, and hasn't been reviewed
        const order = await Order.findOne({ _id: orderId, customerId: customerId, tailorId: tailorId });
        if (!order) return res.status(404).json({ message: 'Order not found for this customer and tailor' });
        if (order.status !== 'Delivered') return res.status(400).json({ message: 'Can only review delivered orders' });
        if (order.isReviewed) return res.status(400).json({ message: 'Order already reviewed' });

        // Create the review
        const review = await Review.create({
            customerId,
            tailorId,
            rating,
            comment
        });

        // Mark order as reviewed
        order.isReviewed = true;
        await order.save();

        // Recalculate tailor average rating
        const allReviews = await Review.find({ tailorId });
        const avgRating = allReviews.reduce((acc, curr) => acc + curr.rating, 0) / allReviews.length;

        // Update Tailor document
        await Tailor.findByIdAndUpdate(tailorId, {
            rating: avgRating.toFixed(1),
            reviewsCount: allReviews.length
        });

        res.status(201).json({ message: 'Review submitted successfully', review });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
