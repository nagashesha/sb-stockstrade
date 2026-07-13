# SB Stocks - Real-Time Paper Trading Platform

A high-fidelity full-stack trading application built for stock enthusiasts to practice trading. Powered by a simulated stock market engine, offering mock real-time price ticks, interactive candlestick charts, watchlist tracking, portfolio valuation, order histories, and a comprehensive Admin dashboard.

## Tech Stack
- **Frontend**: React (Vite), React Router, Lucide Icons, Canvas API, Custom CSS.
- **Backend**: Node.js, Express, Mongoose (MongoDB), JWT, BcryptJS.

---

## Getting Started

Follow these steps to run the application on your local machine:

### Prerequisites
Make sure you have **Node.js** and **MongoDB** installed and running on your system.

### 1. Set Up the Server
1. Open your VS Code terminal and navigate to the `Server` folder:
   ```bash
   cd Server
   ```
2. Install the backend dependencies:
   ```bash
   npm install
   ```
3. Start the Express backend:
   ```bash
   npm start
   ```
   *The server will run on [http://localhost:5000](http://localhost:5000).*

### 2. Set Up the Client (React)
1. Open a new terminal in VS Code and navigate to the `Client` folder:
   ```bash
   cd Client
   ```
2. Install the frontend dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   *The client web app will open at [http://localhost:5173](http://localhost:5173).*

---

## Key Features & How to Test

### 1. Mock Stock Engine
- The backend features a built-in tick generator that simulates active trading volatility on NASDAQ stocks (TSLA, NVDA, KVUE, JNJ, NIO, etc.).
- Prices update every 4 seconds in the background.

### 2. User & Trading Flow
- **Register/Login**: Sign up with a new account (e.g., `test@gmail.com`). You will start with a virtual balance of **$5,000**.
- **Watchlist**: Search for symbols (e.g., `TSLA`, `NVDA`, `AACI`) using the search bar on the Home page, click **Add** to watch them, or click **View Chart** to view historical candlesticks.
- **Interactive Chart**: Hover over candlesticks on the chart page to see a floating tooltip showing the exact *Open, High, Low, Close, and Volume* data for that candle.
- **Trading Panel**: Select **Buy** or **Sell**, choose a product type (**Intraday** or **Delivery**), enter a quantity, and execute.
- **Portfolio & History**: Track active stock quantities, purchase costs, current market values, and check your complete transaction history (deposits/withdrawals) under Profile.

### 3. Admin Flow
- **Access Admin Mode**: Create or log in with an email starting with `admin` or using `admin@sbstocks.com` (e.g., `admin@sbstocks.com`).
- **Admin View**: The dashboard immediately transforms into **SB Stocks (Admin)**. Here, the admin can view:
  - **All Users**: List of all users in the system, showing their user IDs, usernames, emails, and current balances.
  - **Orders**: View all orders placed across all users in the system, complete with transaction IDs and order statuses.
  - **Transactions**: View all deposit/withdrawal transaction records with payment modes and timestamps.
