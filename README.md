# Paper Crypto Trading Game

A mobile app for simulated cryptocurrency trading using virtual coins. Practice trading strategies risk-free with real-time market data!

## Features

- **Virtual Trading**: Start with $10,000 in virtual coins
- **Real Market Data**: Live cryptocurrency prices from CoinGecko
- **Portfolio Tracking**: Monitor your holdings and profit/loss
- **Transaction History**: View all your buy/sell transactions
- **Secure Authentication**: JWT-based user authentication
- **Cross-Platform**: Works on iOS and Android

## Tech Stack

### Mobile App
- React Native with Expo
- TypeScript
- React Navigation
- Axios for API calls

### Backend API
- Node.js with Express
- TypeScript
- SQL Server database
- JWT authentication
- CoinGecko API integration

## Setup Instructions

### Prerequisites
- Node.js (already installed)
- SQL Server (already installed)
- Expo CLI (for mobile development)

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```

3. Update the `.env` file with your SQL Server credentials:
   ```
   DB_SERVER=localhost
   DB_USER=your_username
   DB_PASSWORD=your_password
   JWT_SECRET=your_secure_secret_key
   ```

4. Run the database schema script:
   ```bash
   # Connect to SQL Server and run database/schema.sql
   # You can use sqlcmd or SQL Server Management Studio
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

   The API will be available at `http://localhost:3000`

### Mobile App Setup

1. Navigate to the mobile directory:
   ```bash
   cd mobile
   ```

2. Install dependencies (if not already done):
   ```bash
   npm install
   ```

3. Start the Expo development server:
   ```bash
   npm start
   ```

4. Scan the QR code with Expo Go app (iOS/Android) or press:
   - `a` for Android emulator
   - `i` for iOS simulator (macOS only)
   - `w` for web browser

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Crypto Data
- `GET /api/crypto/list` - Get top cryptocurrencies
- `GET /api/crypto/search?q=bitcoin` - Search cryptocurrencies
- `GET /api/crypto/price/:symbol` - Get specific crypto price

### Trading
- `POST /api/trading/buy` - Buy cryptocurrency
- `POST /api/trading/sell` - Sell cryptocurrency
- `GET /api/trading/portfolio` - Get user portfolio
- `GET /api/trading/history` - Get transaction history

## Database Schema

- **Users**: User accounts and authentication
- **Wallets**: Virtual cash balance per user
- **Holdings**: User cryptocurrency holdings
- **Transactions**: Buy/sell transaction history

## Development

### Backend
- Run in development mode: `npm run dev`
- Build for production: `npm run build`
- Start production: `npm start`

### Mobile
- Start dev server: `npm start`
- Run on Android: `npm run android`
- Run on iOS: `npm run ios`

## Future Enhancements

- Leaderboard and social features
- Advanced order types (limit, stop-loss)
- Market news and education
- Push notifications for price alerts
- Portfolio performance charts
- Multiple fiat currency support

## License

ISC
