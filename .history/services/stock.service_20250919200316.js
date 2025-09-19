const Stock = require('../models/stock.model');
const priceGenerator = require('../utils/priceGenerator');

const ONE_HOUR_IN_MS = 60 * 60 * 1000;

class StockService {
    /**
     * Fetches all stocks and updates their prices using a mock price generator.
     */
    static async updateStockPrices() {
        try {
            console.log('Scheduled job started: Updating stock prices...');
            const stocks = await Stock.find({});
            if (stocks.length === 0) {
                 console.log('No stocks found in the database to update.');
                 return;
            }

            // Prepare bulk operations for efficient database updates
            const bulkOps = stocks.map(stock => {
                const currentPrice = parseFloat(stock.currentPrice.toString());
                const newPrice = priceGenerator.getRandomPrice(currentPrice);
                return {
                    updateOne: {
                        filter: { _id: stock._id },
                        update: { $set: { currentPrice: newPrice.toFixed(4) } }
                    }
                };
            });

            if (bulkOps.length > 0) {
                await Stock.bulkWrite(bulkOps);
                console.log(`Successfully updated prices for ${bulkOps.length} stocks.`);
            }

        } catch (error) {
            console.error('Error during scheduled stock price update:', error);
        }
    }

    /**
     * Starts a recurring job to update stock prices every hour.
     */
    static startHourlyPriceUpdate() {
        console.log('Stock price updater service initialized. Will run every hour.');
        // Run once immediately on startup
        this.updateStockPrices(); 
        // Then set an interval to run it every hour
        setInterval(this.updateStockPrices, ONE_HOUR_IN_MS);
    }
}

module.exports = StockService;
