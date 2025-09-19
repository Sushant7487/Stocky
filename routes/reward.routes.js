const express = require('express');
const router = express.Router();
const rewardController = require('../controllers/reward.controller');

/**
 * @route   POST /api/reward
 * @desc    Record a new stock reward for a user.
 * @access  Public (in a real app, this should be a protected route)
 */
router.post('/', rewardController.createReward);

module.exports = router;

