const mongoose = require('mongoose');
const { Schema } = mongoose;

const StockSchema = new Schema({
    symbol: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        index: true,
    },
    name: {
        type: String,
        required: true,
    },
    currentPrice: {
        // Using Decimal128 for precise financial calculations
        type: Schema.Types.Decimal128,
        required: true,
        default: 0.0
    }
}, { timestamps: true });

module.exports = mongoose.model('Stock', StockSchema);

