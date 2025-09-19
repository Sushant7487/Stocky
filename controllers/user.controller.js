const Reward = require('../models/reward.model');
const Stock = require('../models/stock.model');

// Helper function to calculate a user's total holdings from all rewards
const getPortfolioHoldings = async (userId) => {
    // Aggregation pipeline is efficient for summing up quantities by stock symbol
    const portfolio = await Reward.aggregate([
        { $match: { userId } },
        { $group: {
            _id: '$stockSymbol',
            totalQuantity: { $sum: { $toDecimal: '$quantity' } }
        }}
    ]);

    // Convert the aggregation result into a more usable key-value map
    return portfolio.reduce((acc, item) => {
        acc[item._id] = parseFloat(item.totalQuantity.toString());
        return acc;
    }, {});
};

// GET /:userId/today-stocks
exports.getTodayStocks = async (req, res) => {
    try {
        const { userId } = req.params;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const rewards = await Reward.find({
            userId,
            rewardedAt: { $gte: today, $lt: tomorrow }
        }).select('stockSymbol quantity rewardedAt -_id'); // Exclude the default _id field

        res.status(200).json(rewards);
    } catch (error) {
        console.error("Error fetching today's stocks:", error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// GET /:userId/historical-inr
exports.getHistoricalInrValue = async (req, res) => {
    try {
        const { userId } = req.params;
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        yesterday.setHours(23, 59, 59, 999);

        // Find all rewards up to the end of yesterday
        const historicalRewards = await Reward.find({
            userId,
            rewardedAt: { $lte: yesterday }
        });

        // Calculate the total value based on the purchase price at the time of reward
        const historicalValue = historicalRewards.reduce((total, reward) => {
            const quantity = parseFloat(reward.quantity.toString());
            const price = parseFloat(reward.purchasePrice.toString());
            return total + (quantity * price);
        }, 0);

        res.status(200).json({ userId, historicalValueINR: historicalValue.toFixed(4) });
    } catch (error) {
        console.error("Error fetching historical INR value:", error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// GET /:userId/stats
exports.getUserStats = async (req, res) => {
    try {
        const { userId } = req.params;
        
        // 1. Get today's total rewards grouped by stock
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const rewardsTodayList = await Reward.find({ userId, rewardedAt: { $gte: today } });
        const todayRewards = rewardsTodayList.reduce((acc, r) => {
            const sym = r.stockSymbol;
            const qty = parseFloat(r.quantity.toString());
            acc[sym] = (acc[sym] || 0) + qty;
            return acc;
        }, {});

        // 2. Calculate current portfolio value
        const holdings = await getPortfolioHoldings(userId);
        const stockSymbols = Object.keys(holdings);
        const stocks = await Stock.find({ symbol: { $in: stockSymbols } });
        
        const portfolioCurrentValueINR = stocks.reduce((total, stock) => {
            const quantity = holdings[stock.symbol];
            const currentPrice = parseFloat(stock.currentPrice.toString());
            return total + (quantity * currentPrice);
        }, 0);

        res.status(200).json({
            todayRewards,
            portfolioCurrentValueINR: portfolioCurrentValueINR.toFixed(4)
        });
    } catch (error) {
        console.error("Error fetching user stats:", error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// GET /:userId/portfolio
exports.getUserPortfolio = async (req, res) => {
    try {
        const { userId } = req.params;
        const holdings = await getPortfolioHoldings(userId);
        const stockSymbols = Object.keys(holdings);
        const stocks = await Stock.find({ symbol: { $in: stockSymbols } });

        const portfolioDetails = stocks.map(stock => {
            const quantity = holdings[stock.symbol];
            const currentPrice = parseFloat(stock.currentPrice.toString());
            return {
                stockSymbol: stock.symbol,
                quantity,
                currentValueINR: (quantity * currentPrice).toFixed(4)
            };
        });

        res.status(200).json(portfolioDetails);
    } catch (error) {
        console.error("Error fetching user portfolio:", error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

