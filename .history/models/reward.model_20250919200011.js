const mongoose = require('mongoose');
const { Schema } = mongoose;

const RewardSchema = new Schema({
    rewardId: {
        type: String,
        required: true,
        unique: true, // This is key to preventing duplicate rewards
        index: true,
    },
    userId: {
        type: String,
        required: true,
        ref: 'User',
        index: true,
    },
    stockSymbol: {
        type: String,
        required: true,
        ref: 'Stock'
    },
    quantity: {
        // Allows for fractional shares with high precision
        type: Schema.Types.Decimal128,
        required: true,
    },
    rewardedAt: {
        type: Date,
        required: true,
    },
    purchasePrice: {
        // Stores the price of the stock at the moment of the reward
        type: Schema.Types.Decimal128,
        required: true,
    }
}, { timestamps: true });

module.exports = mongoose.model('Reward', RewardSchema);

