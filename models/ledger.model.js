const mongoose = require('mongoose');
const { Schema } = mongoose;

// Schema for a single entry in a ledger transaction (debit or credit)
const LedgerEntrySchema = new Schema({
    account: {
        type: String,
        required: true,
    },
    debit: {
        type: Schema.Types.Decimal128,
        default: 0.0
    },
    credit: {
        type: Schema.Types.Decimal128,
        default: 0.0
    },
}, { _id: false });

// Schema for the overall ledger transaction
const LedgerSchema = new Schema({
    transactionId: {
        type: String,
        required: true,
        unique: true,
    },
    rewardId: {
        type: String,
        ref: 'Reward',
        index: true,
    },
    date: {
        type: Date,
        required: true,
    },
    entries: [LedgerEntrySchema], // An array of debit/credit entries
    description: {
        type: String,
        required: true,
    }
}, { timestamps: true });

module.exports = mongoose.model('Ledger', LedgerSchema);
