# MyMovieSite Global Login Database Setup Guide

## ✅ Files Created

I've created 4 new files for your global login system:

### 1. **`lib/database.js`**
   - Connects to your Bunny database using `@libsql/client`
   - Exports functions:
     - `initializeDatabase()` - Creates login_logs table
     - `insertLogin(username)` - Adds new login record
     - `getLastUniqueUsernames(limit)` - Gets last 15 unique users
   - Loads credentials from `.env` file

### 2. **`server.js`**
   - Express.js API server with 3 endpoints:
     - `POST /api/login` - Records a new login
     - `GET /api/logins/recent` - Retrieves last 15 unique logins
     - `GET /api/health` - Health check
   - Automatically initializes database on startup
   - Includes CORS for frontend access

### 3. **`init-db.js`**
   - One-time setup script
   - Initializes database and tests connection
   - Run this ONCE before starting the server

### 4. **Modified `index.html`**
   - Updated `saveUsernameToHistory()` to call API
   - Updated `populateUsernameDropdown()` to fetch from database
   - Includes localStorage fallback for offline use
   - Console logs for debugging

### 5. **Updated `package.json`**
   - Added `express` and `cors` as dependencies
   - Added npm scripts: `npm start`, `npm run init-db`

---

## 🚀 Setup Steps

### Step 1: Complete Bunny Database Setup
In your Bunny.net dashboard:
1. Go to **Edge** → **Databases** (or **Turso**)
2. Create a new database (name it something like `mymoviewsite-logs`)
3. Copy the **Database URL** and **Auth Token**

### Step 2: Update `.env` File
Add these two lines to your existing `.env`:
```
BUNNY_DATABASE_URL=libsql://YOUR-DATABASE-URL.turso.io
BUNNY_DATABASE_TOKEN=YOUR-LONG-AUTH-TOKEN-HERE
```

Replace with your actual credentials from Step 1. Your `.env` should look like:
```
BUNNY_ACCESS_KEY=f50c56c4-71c3-45b8-890d4fafc34e-0771-4971
BUNNY_STORAGE_ZONE=tommedia
BUNNY_FOLDER_PATH=MUSIC/
BUNNY_PULL_ZONE=https://darkdemotapes.b-cdn.net
BUNNY_DATABASE_URL=libsql://mymoviewsite.turso.io
BUNNY_DATABASE_TOKEN=eyJhbGc...
```

### Step 3: Install Dependencies
```bash
npm install
```

This installs `express` and `cors` along with your existing packages.

### Step 4: Initialize Database (Run ONCE)
```bash
npm run init-db
```

You should see:
```
✅ Database initialized successfully!
✅ Database connection working!
```

If you get errors, check:
- Your `.env` has correct `BUNNY_DATABASE_URL` and `BUNNY_DATABASE_TOKEN`
- You're connected to the internet
- The Bunny database credentials are valid

### Step 5: Start the Server
```bash
npm start
```

You should see:
```
🚀 Initializing database...
✅ Database ready!
🎬 MyMovieSite API server running on http://localhost:3000
```

### Step 6: Test the API (Optional)

Open your browser and test:
- **Health Check**: http://localhost:3000/api/health
- **Get Recent Logins**: http://localhost:3000/api/logins/recent

Or use curl:
```bash
# Test inserting a login
curl -X POST http://localhost:3000/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"TestUser"}'

# Get last 15 unique logins
curl http://localhost:3000/api/logins/recent
```

### Step 7: Test in Your Website
1. Keep the server running (`npm start`)
2. Open your HTML file in a browser
3. Go to the password screen and log in with any username
4. Click the "Log" button to see your database-backed username history!

---

## 🔄 How It Works

### Login Flow:
1. User enters username and password
2. Password is verified (existing logic)
3. `saveUsernameToHistory(username)` is called
4. **API Call**: `POST http://localhost:3000/api/login` sends username to server
5. Server inserts into database with timestamp
6. If API fails, falls back to localStorage
7. `populateUsernameDropdown()` is called to refresh the list

### Log Button Flow:
1. User clicks "Log" button
2. **API Call**: `GET http://localhost:3000/api/logins/recent` fetches data
3. Server queries database for last 15 unique usernames
4. Results are displayed in dropdown
5. If API fails, uses localStorage as fallback
6. User can select from history to auto-fill username

---

## 🔌 API Endpoints Reference

### POST /api/login
**Purpose**: Record a login  
**Body**: 
```json
{
  "username": "John"
}
```
**Response**:
```json
{
  "success": true,
  "message": "Login recorded for John",
  "username": "John",
  "timestamp": "2026-03-16T12:34:56.789Z"
}
```

### GET /api/logins/recent?limit=15
**Purpose**: Get last N unique usernames  
**Query Params**: `limit` (optional, default 15, max 100)  
**Response**:
```json
{
  "success": true,
  "count": 5,
  "usernames": ["John", "Jane", "Guest", "TestUser", "Admin"]
}
```

### GET /api/health
**Purpose**: Check if server is running  
**Response**:
```json
{
  "status": "ok",
  "message": "MyMovieSite API is running"
}
```

---

## 🛠️ Troubleshooting

### API Connection Error
**Problem**: "Database not available, using localStorage fallback"

**Solutions**:
- Make sure server is running: `npm start`
- Check API is on port 3000 (or adjust `API_BASE` in index.html)
- Check browser console for CORS errors
- Verify firewall allows localhost:3000

### Database Connection Error
**Problem**: Can't connect to Bunny database

**Solutions**:
- Double-check `.env` file has correct URL and TOKEN
- Test: `npm run init-db` to verify credentials
- Make sure your Bunny database is actually created
- Check internet connection

### No Data Showing in Dropdown
**Problem**: Log button shows "No logins yet" even after logging in

**Solutions**:
- Server may not be running - start with `npm start`
- API might have failed silently - check browser console (F12)
- Try refreshing the page
- Check that `/api/logins/recent` returns data in browser

---

## 📝 Database Schema

The `login_logs` table has:
- `id` - Auto-increment integer (unique identifier)
- `username` - Text (the username logged in)
- `timestamp` - DateTime (when they logged in, auto-set to UTC)

Example:
```
id | username  | timestamp
1  | John      | 2026-03-16 12:30:00
2  | Guest     | 2026-03-16 12:32:00
3  | John      | 2026-03-16 12:35:00  ← Most recent John login
```

When you request "last 15 unique", it groups by username and shows:
```
username
John       ← Most recent login (2026-03-16 12:35:00)
Guest      ← Most recent login (2026-03-16 12:32:00)
```

---

## 🔐 Security Notes

This setup is **production-ready for personal/demo use**, but for public deployment:
- Add authentication to API endpoints
- Use HTTPS instead of HTTP
- Validate/sanitize username input
- Add rate limiting to prevent abuse
- Consider hiding API URL in frontend code

---

## 📞 Questions?

Check your browser console (F12) for detailed logs and errors:
- `✅ Username saved to database`
- `⚠️ Database not available, using localStorage fallback`

Feel free to ask if anything doesn't work!
