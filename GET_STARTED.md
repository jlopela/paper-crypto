# Get Started Checklist

Follow these steps in order to launch your Paper Crypto app!

## ☐ Step 1: Database Setup

- [ ] Open your SQL Server client (sqlcmd, Azure Data Studio, or SSMS)
- [ ] Run the database schema:
  ```bash
  sqlcmd -S localhost -U your_username -P your_password -i /home/ubuntu/projects/paper-crypto/database/schema.sql
  ```
- [ ] Verify database created:
  ```sql
  USE PaperCryptoDB;
  SELECT name FROM sys.tables;
  -- Should show: Users, Wallets, Holdings, Transactions
  ```

## ☐ Step 2: Backend Configuration

- [ ] Navigate to backend folder:
  ```bash
  cd /home/ubuntu/projects/paper-crypto/backend
  ```
- [ ] Create .env file:
  ```bash
  cp .env.example .env
  ```
- [ ] Edit .env with your credentials:
  ```bash
  nano .env
  ```
- [ ] Update these critical values:
  - [ ] `DB_USER=your_actual_sql_username`
  - [ ] `DB_PASSWORD=your_actual_sql_password`
  - [ ] `JWT_SECRET=create_a_random_secret_string`

## ☐ Step 3: Start Backend

- [ ] Still in backend folder, start the server:
  ```bash
  npm run dev
  ```
- [ ] Verify you see:
  ```
  Connected to SQL Server database
  🚀 Server is running on port 3000
  ```
- [ ] Leave this terminal running!

## ☐ Step 4: Mobile App Configuration

- [ ] Open a NEW terminal window
- [ ] Navigate to mobile folder:
  ```bash
  cd /home/ubuntu/projects/paper-crypto/mobile
  ```
- [ ] **IMPORTANT:** If testing on a phone (not emulator):
  - [ ] Get your computer's IP address:
    ```bash
    hostname -I | awk '{print $1}'
    ```
  - [ ] Edit `src/services/api.ts`:
    ```bash
    nano src/services/api.ts
    ```
  - [ ] Change this line:
    ```typescript
    const API_BASE_URL = 'http://localhost:3000/api';
    ```
    To:
    ```typescript
    const API_BASE_URL = 'http://YOUR_IP_ADDRESS:3000/api';
    ```
    Example: `http://192.168.1.100:3000/api`

## ☐ Step 5: Start Mobile App

- [ ] Start Expo:
  ```bash
  npm start
  ```
- [ ] Choose your testing method:
  - [ ] **Phone:** Install "Expo Go" app, scan QR code
  - [ ] **Android emulator:** Press `a`
  - [ ] **iOS simulator:** Press `i` (macOS only)
  - [ ] **Web browser:** Press `w`

## ☐ Step 6: Test the App

- [ ] App loads successfully
- [ ] Click "Register" button
- [ ] Create account with:
  - Email: test@example.com
  - Password: password123
- [ ] Verify you receive "Welcome! $10,000 virtual coins" message
- [ ] Go to "Market" tab
- [ ] Search for "Bitcoin"
- [ ] Tap on Bitcoin
- [ ] Enter quantity: 0.01
- [ ] Tap "Buy Bitcoin"
- [ ] Verify success message
- [ ] Go to "Portfolio" tab
- [ ] Verify Bitcoin appears in holdings
- [ ] Pull down to refresh
- [ ] Go to "History" tab
- [ ] Verify transaction appears

## ✅ Success Indicators

You'll know it's working when:
- Backend shows database connection
- Mobile app loads without errors
- You can create an account
- You receive $10,000 starting balance
- Crypto prices display
- You can buy/sell crypto
- Portfolio updates correctly
- Transaction history shows trades

## ⚠️ Common Issues

### "Cannot connect to database"
- SQL Server not running
- Wrong credentials in backend/.env
- Database not created

**Fix:**
```bash
# Check SQL Server status
sudo systemctl status mssql-server

# Verify connection
sqlcmd -S localhost -U your_username -P your_password
```

### "Network request failed" in mobile app
- Backend not running
- Wrong IP in API_BASE_URL
- Phone and computer not on same Wi-Fi

**Fix:**
```bash
# Check backend is running
curl http://localhost:3000

# Get your IP
hostname -I

# Update mobile/src/services/api.ts with correct IP
```

### "Port 3000 already in use"
**Fix:**
```bash
# In backend/.env, change:
PORT=3001

# In mobile/src/services/api.ts, update:
const API_BASE_URL = 'http://YOUR_IP:3001/api';
```

### Expo won't start
**Fix:**
```bash
cd /home/ubuntu/projects/paper-crypto/mobile
npm start -- --clear
```

## 📚 Documentation

- **QUICK_START.md** - Fast reference guide
- **SETUP.md** - Detailed setup instructions
- **README.md** - Project overview
- **PROJECT_SUMMARY.md** - Complete technical details

## 🎉 You're Done!

Once all checkboxes are complete, your Paper Crypto trading game is live!

Start trading and have fun learning crypto without any risk!

---

**Need Help?**
- Check SETUP.md for detailed troubleshooting
- Review backend terminal for error messages
- Shake phone → "Debug" for mobile errors
- Test API with: `curl http://localhost:3000`
