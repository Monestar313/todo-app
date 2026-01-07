# 🚀 QUICK START GUIDE - Starting Your Backend Server

## Current Status
❌ Node.js is NOT installed
✅ Backend code is ready
✅ Frontend app is working

## What You Need To Do

### STEP 1: Install Node.js (5 minutes)

1. **Download Node.js**
   - Go to: https://nodejs.org
   - Click the BIG GREEN button: "Download Node.js (LTS)"
   - Wait for download (50-100 MB)

2. **Install Node.js**
   - Open the downloaded file (node-vXX.XX.X-x64.msi)
   - Click "Next" through the installer
   - Accept the license agreement
   - Keep default installation location
   - Check "Automatically install necessary tools"
   - Click "Install"
   - Wait 2-3 minutes
   - Click "Finish"

3. **Verify Installation**
   - Close any open PowerShell/Terminal windows
   - Open NEW PowerShell or Command Prompt
   - Type: `node --version`
   - You should see: v20.x.x or v18.x.x
   - Type: `npm --version`
   - You should see: 10.x.x or 9.x.x

### STEP 2: Install Dependencies

Open PowerShell/Terminal in the backend folder and run:

```bash
cd C:\Users\JdoAh\todo-app\backend
npm install
```

This installs all required packages (takes 2-3 minutes).

### STEP 3: Start the Server

```bash
npm start
```

You should see:
```
🚀 ================================
   Server running in development mode
   Port: 5000
   URL: http://localhost:5000
🚀 ================================
```

### STEP 4: Test the Server

Open browser and go to: http://localhost:5000

You should see:
```json
{
  "message": "🚀 Todo App API",
  "version": "1.0.0"
}
```

## Alternative: Use START.bat

After installing Node.js, you can simply:
1. Navigate to: `C:\Users\JdoAh\todo-app\backend`
2. Double-click: `START.bat`
3. Server starts automatically!

## Troubleshooting

### "node is not recognized"
- Node.js not installed correctly
- Close and reopen PowerShell/Terminal
- Reinstall Node.js

### "Cannot find module"
- Run: `npm install` in backend folder

### "Port 5000 already in use"
- Close other applications using port 5000
- Or change PORT in .env file to 5001

## Need Help?

After installing Node.js, come back and say "installed" or "done"!

---

**Remember: Your frontend app already works without the backend!**
The backend adds: cloud sync, multi-device access, and enterprise security.

