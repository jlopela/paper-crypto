# Quick Start Guide

Get Paper Crypto up and running in 5 minutes!

## 1. Setup Database (2 minutes)

```bash
# Connect to SQL Server and run the schema
sqlcmd -S localhost -U your_username -P your_password -i database/schema.sql

# Or use your SQL client to run: database/schema.sql
```

## 2. Configure Backend (1 minute)

```bash
cd backend
cp .env.example .env
nano .env  # Update DB credentials and JWT secret
```

**Critical settings in .env:**
- `DB_USER` - Your SQL Server username
- `DB_PASSWORD` - Your SQL Server password
- `JWT_SECRET` - Change to a random string

## 3. Start Backend (30 seconds)

```bash
cd backend
npm run dev
```

Expected output:
```
Connected to SQL Server database
🚀 Server is running on port 3000
```

## 4. Start Mobile App (1 minute)

```bash
# In a new terminal
cd mobile

# Update API URL in src/services/api.ts if testing on phone
# Change localhost to your computer's IP address

npm start
```

Scan QR code with Expo Go app or press:
- `a` for Android
- `i` for iOS
- `w` for web

## 5. Test It! (30 seconds)

1. Tap "Register"
2. Create account → Get $10,000!
3. Browse cryptocurrencies
4. Buy Bitcoin!
5. Check your portfolio

## Common Issues

**Can't connect to backend from phone?**
- Edit `mobile/src/services/api.ts`
- Change `localhost` to your computer's IP (e.g., `192.168.1.100`)

**Database connection failed?**
- Check SQL Server is running
- Verify credentials in `backend/.env`

**Port 3000 in use?**
- Change `PORT=3001` in `backend/.env`
- Update mobile app's API URL

## File Structure

```
paper-crypto/
├── backend/              # Express API
│   ├── src/
│   │   ├── controllers/  # Business logic
│   │   ├── models/       # Database models
│   │   ├── routes/       # API endpoints
│   │   └── services/     # External APIs (CoinGecko)
│   └── .env             # Configuration (you create this)
│
├── mobile/              # React Native app
│   └── src/
│       ├── screens/     # UI screens
│       ├── navigation/  # App navigation
│       ├── context/     # Auth state
│       └── services/    # API calls
│
└── database/
    └── schema.sql       # Database setup
```

## Key Files to Know

- `backend/.env` - Backend configuration
- `mobile/src/services/api.ts` - API endpoint URL
- `database/schema.sql` - Database structure
- `SETUP.md` - Detailed setup instructions

## Next Steps

- [ ] Read SETUP.md for detailed instructions
- [ ] Customize initial balance in backend/.env
- [ ] Explore the codebase
- [ ] Add new features!

## Useful Commands

```bash
# Backend
cd backend
npm run dev          # Start development server
npm run build        # Build for production
npm start           # Run production build

# Mobile
cd mobile
npm start           # Start Expo
npm start -- --clear # Clear cache
```

Happy trading! 🚀📈
