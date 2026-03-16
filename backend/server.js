const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

const authRoutes = require('./routes/authRoutes');
const tailorRoutes = require('./routes/tailorRoutes');
const orderRoutes = require('./routes/orderRoutes');
const customerRoutes = require('./routes/customerRoutes');

// Basic Health Route
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'SmartTailor API is running' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tailor', tailorRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/customer', customerRoutes);

// Initialize Database & Server
const startServer = async () => {
    try {
        // Spin up an in-memory MongoDB instance for the hackathon
        const mongod = await MongoMemoryServer.create();
        const uri = mongod.getUri();

        await mongoose.connect(uri);
        console.log(`MongoDB connected successfully to In-Memory DB: ${uri}`);

        app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    } catch (err) {
        console.error('Failed to start server:', err);
    }
};

startServer();
