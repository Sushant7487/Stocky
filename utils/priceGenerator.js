// This is a hypothetical utility to simulate fetching stock prices.
// In a real-world application, this would make an API call to a financial data provider.

class PriceGenerator {
    /**
     * Generates a new random price based on a base price to simulate market fluctuation.
     * @param {number} basePrice - The current price of the stock.
     * @returns {number} - A new, slightly fluctuated price.
     */
    static getRandomPrice(basePrice = 2500) {
        // Fluctuate the price by up to 5% up or down
        const percentageFluctuation = 0.05;
        const fluctuation = (Math.random() * 2 - 1) * percentageFluctuation * basePrice;
        const newPrice = basePrice + fluctuation;
        
        // Ensure the price doesn't go below a certain threshold (e.g., 1% of base price)
        return newPrice > (basePrice * 0.01) ? newPrice : basePrice * 0.01;
    }
}

module.exports = PriceGenerator;

