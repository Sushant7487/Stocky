# Stocky 

**Applicant:** Sushant Mahadev Telekune  
**Date:** September 19, 2025  


## 1. Understanding the Task  

This project is a backend system for a company called Stocky.  
Stocky gives users fractional shares of Indian stocks (like Reliance, TCS, Infosys) as rewards.  

The backend system must:  
- Provide APIs for creating rewards and viewing user portfolios.  
- Maintain a database schema for rewards and ledger entries.  
- Handle business logic like updating stock prices and preventing duplicates.  
- Be robust against issues like rounding errors or duplicate rewards.  


## 2. Setup and Installation  

### Prerequisites  
- Node.js installed  
- MongoDB running (local or MongoDB Atlas cluster)  

### Steps to Run  
1. Clone or download this project.  
2. Open the project folder in terminal.  
3. Install dependencies:  
   ```bash
   npm install
   ```
4. Create a `.env` file in the root folder (use `.env.example` as reference).  
   Add your MongoDB connection string:  
   ```
   MONGO_URI=your_mongodb_connection_string_here
   ```
5. Start the development server:  
   ```bash
   npm run dev
   ```
6. The app will run on:  
   ```
   http://localhost:3000
   ```

## 3. Key Design Decisions  

- **Stack Used:** Node.js, Express, MongoDB, Mongoose  
  - Express: Fast and simple for building APIs  
  - MongoDB: Flexible for user portfolio & ledger data  
  - Mongoose: Schema validation  

- **Service-Oriented Structure:**  
  Business logic (ledger, stock price update) is inside `/services`.  
  This keeps controllers clean and reusable.  

- **Accurate Financial Data:**  
  Used `Decimal128` for all amounts and shares to avoid rounding errors.  

- **Duplicate Prevention:**  
  `rewardId` is unique in database.  
  If duplicate reward comes, API returns 409 Conflict.  


## 4. API Endpoints  

Base URL: `/api`

### POST /reward  
Create a new reward for a user and update ledger.  

**Body Example:**
```json
{
  "rewardId": "RWD1001",
  "userId": "USR2001",
  "stockSymbol": "RELIANCE",
  "quantity": 2.5,
  "timestamp": "2025-09-19T14:00:00Z"
}

### GET /users/:userId/portfolio  
Get user’s complete portfolio with current stock prices.  

### GET /users/:userId/today-stocks  
Get all rewards given today for the user.  


### GET /users/:userId/historical-inr  
Get total INR value of user’s rewards for previous days.  

### GET /users/:userId/stats  
Get:  
- Today’s rewarded shares (grouped by stock).  
- Current INR value of full portfolio.  


## 5. Database Schema  

Collections used in MongoDB:  

- **users** → Stores each user’s portfolio (quick reads).  
- **stocks** → Stores latest stock prices (updated hourly).  
- **rewards** → Log of every reward (immutable, prevents duplicates).  
- **ledgers** → Double-entry accounting (debits & credits, fees, brokerage).  

## 6. Extra Features  

- Handles duplicate rewards (using unique index).  
- Uses background service to update stock prices every hour.  
- Designed to handle financial accuracy with decimals.  
- Can be extended to handle stock splits, refunds, or API downtime.  
