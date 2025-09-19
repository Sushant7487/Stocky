const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');

/**
 * @route   GET /api/users/:userId/today-stocks
 * @desc    Get all stock rewards for a specific user for today.
 * @access  Public
 */
router.get('/:userId/today-stocks', userController.getTodayStocks);

/**
 * @route   GET /api/users/:userId/historical-inr
 * @desc    Get the historical INR value of a user's portfolio (up to yesterday).
 * @access  Public
 */
router.get('/:userId/historical-inr', userController.getHistoricalInrValue);

/**
 * @route   GET /api/users/:userId/stats
 * @desc    Get user statistics, including today's rewards and portfolio value.
 * @access  Public
 */
router.get('/:userId/stats', userController.getUserStats);

/**
 * @route   GET /api/users/:userId/portfolio (Bonus)
 * @desc    Get a detailed breakdown of the user's current stock holdings.
 * @access  Public
 */
router.get('/:userId/portfolio', userController.getUserPortfolio);

module.exports = router;

