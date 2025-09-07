# Quick MongoDB Setup Guide

## 🚀 Fastest Solution: MongoDB Atlas (5 minutes)

### Step 1: Create MongoDB Atlas Account
1. Go to https://www.mongodb.com/atlas
2. Click "Try Free" and create an account
3. Choose "Build a database" → "M0 FREE" → "Create"

### Step 2: Create Database User
1. Go to "Database Access" in the left sidebar
2. Click "Add New Database User"
3. Username: `bloguser`
4. Password: `blogpass123` (or generate a secure one)
5. Database User Privileges: "Read and write to any database"
6. Click "Add User"

### Step 3: Network Access
1. Go to "Network Access" in the left sidebar
2. Click "Add IP Address"
3. Click "Allow Access from Anywhere" (0.0.0.0/0)
4. Click "Confirm"

### Step 4: Get Connection String
1. Go to "Database" in the left sidebar
2. Click "Connect" on your cluster
3. Choose "Connect your application"
4. Copy the connection string (looks like):
   ```
   mongodb+srv://bloguser:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

### Step 5: Update Your Project
1. Open `backend/.env` file
2. Replace the MONGODB_URI line with your connection string:
   ```env
   MONGODB_URI=mongodb+srv://bloguser:blogpass123@cluster0.xxxxx.mongodb.net/blog-platform?retryWrites=true&w=majority
   ```
3. Save the file

### Step 6: Restart Backend
```bash
# Stop the current backend (Ctrl+C)
# Then restart:
cd backend
npm run dev
```

## 🔧 Alternative: Local MongoDB (Requires Admin Access)

If you prefer local MongoDB:

### Windows (PowerShell as Administrator):
```powershell
# Install MongoDB Community Server
winget install MongoDB.Server

# Start MongoDB service
net start MongoDB

# Or install via Chocolatey:
choco install mongodb
```

### Using MongoDB Compass (GUI)
1. Download from https://www.mongodb.com/products/compass
2. Install and connect to `mongodb://localhost:27017`

## 🐳 Alternative: Docker (If Available)

If you have Docker installed:
```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

## ✅ Verification

Once MongoDB is connected, you should see:
```
Connected to MongoDB
Server running on port 5000
```

The frontend should load without database timeout errors.

## 🆘 Troubleshooting

**Connection Timeout Errors:**
- Ensure MongoDB is running
- Check your connection string
- Verify network access (for Atlas)

**Authentication Errors:**
- Verify username/password in connection string
- Check database user permissions

**Network Errors:**
- For Atlas: Whitelist your IP address
- For local: Ensure MongoDB service is started
