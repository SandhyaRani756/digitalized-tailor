const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    tailorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tailor', required: true },
    clothType: { type: String, required: true },
    price: { type: Number },
    deliveryDate: { type: Date },
    status: {
        type: String,
        enum: ['Pending', 'Accepted', 'Stitching', 'Ready', 'Delivered', 'Cancelled'],
        default: 'Pending'
    },
    specialDesign: { type: String },
    isReviewed: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
