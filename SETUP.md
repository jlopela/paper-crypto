# Paper Crypto - Setup Guide

Complete step-by-step guide to get the Paper Crypto Trading Game running.

## Prerequisites

✅ Node.js (already installed)
✅ SQL Server (already installed)
- Expo Go app on your phone (for testing mobile app)

## Step 1: Database Setup

1. Connect to your SQL Server instance using your preferred method (sqlcmd, Azure Data Studio, or SQL Server Management Studio)

2. Run the database schema script:
   ```bash
   # Option 1: Using sqlcmd
   sqlcmd -S localhost -U your_username -P your_password -i database/schema.sql

   # Option 2: Copy and paste the contents of database/schema.sql into your SQL client
   ```

3. Verify the database was created:
   ```sql
   USE PaperCryptoDB;
   SELECT * FROM sys.tables;
   ```

   You should see: Users, Wallets, Holdings, Transactions

## Step 2: Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd /home/ubuntu/projects/paper-crypto/backend
   ```

2. Create your `.env` file:
   ```bash
   cp .env.example .env
   ```

3. Edit the `.env` file with your actual credentials:
   ```bash
   nano .env
   ```

   Update these values:
   ```env
   # Server Configuration
   PORT=3000
   NODE_ENV=development

   # SQL Server Configuration
   DB_SERVER=localhost
   DB_PORT=1433
   DB_DATABASE=PaperCryptoDB
   DB_USER=your_actual_username
   DB_PASSWORD=your_actual_password
   DB_ENCRYPT=true
   DB_TRUST_SERVER_CERTIFICATE=true

   # JWT Configuration (change this to a random string)
   JWT_SECRET=your_super_secret_jwt_key_change_this
   JWT_EXPIRATION=7d

   # App Configuration
   INITIAL_VIRTUAL_BALANCE=10000
   ```

4. Start the backend server:
   ```bash
   npm run dev
   ```

   You should see:
   ```
   Connected to SQL Server database
   🚀 Server is running on port 3000
   📊 Environment: development
   🔗 API available at http://localhost:3000
   ```

5. Test the API (in a new terminal):
   ```bash
   curl http://localhost:3000
   ```

   You should get a JSON response with API information.

## Step 3: Mobile App Setup

1. Open a new terminal and navigate to the mobile directory:
   ```bash
   cd /home/ubuntu/projects/paper-crypto/mobile
   ```

2. Update the API URL in `src/services/api.ts`:

   Find this line:
   ```typescript
   const API_BASE_URL = 'http://localhost:3000/api';
   ```

   **Important:**
   - If testing on a physical device, change `localhost` to your computer's IP address:
     ```typescript
     const API_BASE_URL = 'http://192.168.1.XXX:3000/api';
     ```
   - To find your IP address:
     ```bash
     # On Linux
     hostname -I | awk '{print $1}'

     # Or
     ip addr show | grep "inet " | grep -v 127.0.0.1
     ```

3. Start the Expo development server:
   ```bash
   npm start
   ```

4. Test the app:
   - **On your phone:** Install "Expo Go" app, scan the QR code
   - **On Android emulator:** Press `a`
   - **On iOS simulator (macOS only):** Press `i`
   - **On web browser:** Press `w`

## Step 4: Test the Application

1. **Create an account:**
   - Open the app
   - Tap "Don't have an account? Register"
   - Enter email and password
   - Tap "Create Account"
   - You should receive $10,000 in virtual coins

2. **Browse cryptocurrencies:**
   - Go to "Market" tab
   - Search for "Bitcoin" or "Ethereum"
   - View real-time prices

3. **Make a trade:**
   - Tap on any cryptocurrency
   - Enter a quantity
   - Tap "Buy"
   - Check your portfolio

4. **View your portfolio:**
   - Go to "Portfolio" tab
   - See your holdings and profit/loss
   - Pull down to refresh

5. **View transaction history:**
   - Go to "History" tab
   - See all your buy/sell transactions

## Troubleshooting

### Backend won't start

**Error: "Cannot connect to database"**
- Check SQL Server is running
- Verify credentials in `.env` file
- Test connection: `sqlcmd -S localhost -U username -P password`

**Error: "Port 3000 already in use"**
- Change PORT in `.env` to a different port (e.g., 3001)
- Update the mobile app's API_BASE_URL accordingly

### Mobile app won't connect

**Error: "Network request failed"**
- Ensure backend is running (`npm run dev` in backend folder)
- Check API_BASE_URL uses correct IP address (not localhost if on phone)
- Ensure phone and computer are on same Wi-Fi network
- Check firewall isn't blocking port 3000

**Expo won't start**
- Clear cache: `npm start -- --clear`
- Restart: Press `r` in terminal

### Database errors

**Error: "Invalid object name 'Users'"**
- Database schema not created
- Run `database/schema.sql` again

**Error: "Cannot insert duplicate key"**
- Email already registered
- Use different email or delete user from database

## Development Commands

### Backend
```bash
# Development mode (auto-reload)
npm run dev

# Build for production
npm run build

# Run production build
npm start
```

### Mobile
```bash
# Start development server
npm start

# Run on Android
npm run android

# Run on iOS (macOS only)
npm run ios

# Run on web
npm run web

# Clear cache
npm start -- --clear
```

## API Testing with curl

Test API endpoints:

```bash
# Register user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Get crypto list (requires token from login)
curl http://localhost:3000/api/crypto/list \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Next Steps

Once everything is working:
1. Customize the initial balance in `.env`
2. Explore the codebase
3. Add new features (leaderboard, charts, etc.)
4. Build for production deployment

## Need Help?

- Check the main README.md for architecture details
- Review the API documentation in README.md
- Check backend logs for errors
- Check mobile app console for errors (shake phone → "Debug")
