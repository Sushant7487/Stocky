const Ledger = require('../models/ledger.model');
const { v4: uuidv4 } = require('uuid');

class LedgerService {
    /**
     * Records a reward transaction in the double-entry ledger.
     * @param {object} reward - The saved Mongoose reward object.
     * @param {number} totalCost - The total cost of the stocks (quantity * price).
     * @param {object} session - The Mongoose transaction session.
     * @returns {Promise<object>} The saved ledger transaction document.
     */
    static async recordRewardTransaction(reward, totalCost, session) {
        const { rewardId, userId, stockSymbol, rewardedAt, quantity } = reward;

        // Calculate hypothetical fees for internal accounting
        const brokerage = totalCost * 0.005; // 0.5%
        const stt = totalCost * 0.001;       // 0.1% Securities Transaction Tax
        const gst = brokerage * 0.18;      // 18% GST on brokerage fee
        const totalFees = brokerage + stt + gst;
        const totalCashOutflow = totalCost + totalFees;

        const transaction = new Ledger({
            transactionId: uuidv4(),
            rewardId,
            date: rewardedAt,
            description: `Reward of ${quantity.toString()} ${stockSymbol} shares to user ${userId}`,
            entries: [
                // DEBIT: Increase in asset (user's portfolio of a specific stock)
                {
                    account: `UserPortfolio:Stock:${stockSymbol}`,
                    debit: totalCost.toFixed(4),
                    credit: '0'
                },
                // DEBIT: Increase in expenses (company fees)
                { account: 'Expense:Brokerage', debit: brokerage.toFixed(4), credit: '0' },
                { account: 'Expense:STT', debit: stt.toFixed(4), credit: '0' },
                { account: 'Expense:GST', debit: gst.toFixed(4), credit: '0' },
                
                // CREDIT: Decrease in asset (company's cash)
                {
                    account: 'Asset:Cash',
                    debit: '0',
                    credit: totalCashOutflow.toFixed(4)
                }
            ]
        });

        return transaction.save({ session });
    }
}

module.exports = LedgerService;
