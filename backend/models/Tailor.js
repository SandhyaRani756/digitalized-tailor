const mongoose = require('mongoose');

const tailorSchema = new mongoose.Schema({
    shopName: { type: String, required: true },
    phone: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    location: { type: String, required: true },
    coordinates: {
        lat: { type: Number },
        lng: { type: Number }
    },
    services: [{ type: String }],
    priceRange: { type: String },
    rating: { type: Number, default: 0 },
    reviewsCount: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Tailor', tailorSchema);
