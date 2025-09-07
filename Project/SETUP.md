# Project Setup Guide

## Prerequisites Installation

### 1. Install Node.js and npm

**For Windows:**
1. Go to https://nodejs.org/
2. Download the LTS version (recommended)
3. Run the installer and follow the setup wizard
4. Restart your command prompt/PowerShell
5. Verify installation:
   ```powershell
   node --version
   npm --version
   ```

**Alternative - Using Chocolatey (Windows):**
```powershell
# Install Chocolatey if not already installed
Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))

# Install Node.js
choco install nodejs
```

**Alternative - Using Winget (Windows 10/11):**
```powershell
winget install OpenJS.NodeJS
```

### 2. Install MongoDB

**Option 1: MongoDB Community Server (Local)**
1. Go to https://www.mongodb.com/try/download/community
2. Download MongoDB Community Server
3. Install following the setup wizard
4. Start MongoDB service

**Option 2: MongoDB Atlas (Cloud - Recommended)**
1. Go to https://www.mongodb.com/atlas
2. Create a free account
3. Create a new cluster
4. Get your connection string
5. Update the MONGODB_URI in your .env file

## Project Installation Steps

### 1. Backend Setup
```powershell
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Copy environment file
copy .env.example .env

# Edit .env file with your configuration
notepad .env
```

### 2. Frontend Setup
```powershell
# Navigate to frontend directory (from project root)
cd frontend

# Install dependencies
npm install
```

### 3. Environment Configuration

Update the `backend/.env` file with your settings:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/blog-platform
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
FRONTEND_URL=http://localhost:3000
```

**For MongoDB Atlas, your MONGODB_URI should look like:**
```
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/blog-platform?retryWrites=true&w=majority
```

### 4. Start the Application

**Backend (Terminal 1):**
```powershell
cd backend
npm run dev
```

**Frontend (Terminal 2):**
```powershell
cd frontend
npm start
```

### 5. Access the Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Health Check: http://localhost:5000/api/health

## Troubleshooting

### Common Issues

1. **"npm is not recognized"**
   - Solution: Install Node.js from nodejs.org
   - Restart your terminal after installation

2. **MongoDB connection error**
   - Check if MongoDB is running (local installation)
   - Verify connection string in .env file
   - Ensure network access for MongoDB Atlas

3. **Port already in use**
   - Change PORT in backend/.env file
   - Kill existing processes using the port

4. **CORS errors**
   - Verify FRONTEND_URL in backend/.env matches your React app URL

### Useful Commands

```powershell
# Check Node.js and npm versions
node --version
npm --version

# Check if ports are in use
netstat -ano | findstr :3000
netstat -ano | findstr :5000

# Kill process by PID (if port is occupied)
taskkill /PID <PID> /F
```

## Next Steps

1. Create a MongoDB database (locally or on Atlas)
2. Run the backend server
3. Run the frontend application
4. Register a new user account
5. Start creating blog posts!

## Development Workflow

1. **Backend changes:** Server will auto-restart with nodemon
2. **Frontend changes:** Browser will auto-reload
3. **Database changes:** Restart backend server if schema changes

For more detailed information, see the main README.md file.
