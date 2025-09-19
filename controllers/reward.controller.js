const Reward = require('../models/reward.model');
const User = require('../models/user.model');
const Stock = require('../models/stock.model');
const LedgerService = require('../services/ledger.service');
const mongoose = require('mongoose');

exports.createReward = async (req, res) => {
    const { rewardId, userId, stockSymbol, quantity, timestamp } = req.body;

    // 1. Validate input
    if (!rewardId || !userId || !stockSymbol || !quantity || !timestamp) {
        return res.status(400).json({ message: 'All fields are required: rewardId, userId, stockSymbol, quantity, timestamp.' });
    }

    // Use a session for atomic transactions to ensure data integrity
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        // 2. Check for duplicate rewardId to prevent replay attacks
        const existingReward = await Reward.findOne({ rewardId }).session(session);
        if (existingReward) {
            await session.abortTransaction();
            session.endSession();
            return res.status(409).json({ message: 'Conflict: This reward has already been processed.' });
        }
        
        // 3. Find or create user and stock
        // The `upsert` option creates the document if it doesn't exist.
        await User.findOneAndUpdate({ userId }, { userId, name: `User ${userId}` }, { upsert: true, session });
        
        const stock = await Stock.findOneAndUpdate(
            { symbol: stockSymbol.toUpperCase() },
            { symbol: stockSymbol.toUpperCase(), name: `${stockSymbol} Stock`, currentPrice: '2500.00' }, // Default price
            { upsert: true, new: true, session }
        );
        
        const purchasePrice = parseFloat(stock.currentPrice.toString());
        const totalCost = purchasePrice * quantity;
        
        // 4. Create the new reward record
        const newReward = new Reward({
            rewardId,
            userId,
            stockSymbol: stock.symbol,
            quantity,
            rewardedAt: new Date(timestamp),
            purchasePrice
        });
        const savedReward = await newReward.save({ session });

        // 5. Create the corresponding double-entry ledger transaction
        const ledgerTransaction = await LedgerService.recordRewardTransaction(savedReward, totalCost, session);

        // If all operations succeed, commit the transaction
        await session.commitTransaction();
        session.endSession();

        res.status(201).json({
            message: 'Reward processed successfully',
            reward: savedReward,
            ledgerTransaction
        });

    } catch (error) {
        // If any error occurs, abort the entire transaction
        await session.abortTransaction();
        session.endSession();
        console.error('Error creating reward:', error);
        res.status(500).json({ message: 'Internal server error while processing the reward.' });
    }
};

