const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
    name: { type: String, required: true },
    phone: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    location: {
        lat: { type: Number },
        lng: { type: Number }
    },
    measurements: {
        chest: Number,
        shoulder: Number,
        waist: Number,
        sleeve: Number,
        length: Number,
        extra: String
    }
}, { timestamps: true });

module.exports = mongoose.model('Customer', customerSchema);
