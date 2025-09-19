const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

const connectDB = require('./config/db');
const rewardRoutes = require('./routes/reward.routes');
const userRoutes = require('./routes/user.routes');
const StockService = require('./services/stock.service');

const app = express();

// Middleware to parse JSON bodies
app.use(express.json());

// Connect to the MongoDB database
connectDB();

// API Routes
app.use('/api/reward', rewardRoutes);
app.use('/api/users', userRoutes);

// A simple root endpoint to check if the API is running
app.get('/', (req, res) => {
    res.send('Welcome to the Stocky API');
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    // Initialize the hourly stock price update job
    StockService.startHourlyPriceUpdate();
});
