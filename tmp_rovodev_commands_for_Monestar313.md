# 🚀 Deployment Commands for Monestar313

## STEP 1: Create GitHub Repository

### A. Create the Repository on GitHub Website

1. Open this link: https://github.com/new
2. Fill in:
   - Repository name: `todo-app`
   - Description: (optional) "My awesome todo app"
   - Make it **PUBLIC** ✅
   - **DO NOT** check "Add a README file"
   - **DO NOT** check "Add .gitignore"
   - **DO NOT** check "Choose a license"
3. Click "**Create repository**"

### B. Run These Commands

Open PowerShell in your `todo-app` folder and run these commands **one by one**:

```powershell
# Initialize Git
git init

# Add all files
git add .

# Create first commit
git commit -m "Initial commit - Todo App"

# Rename branch to main
git branch -M main

# Connect to your GitHub repository
git remote add origin https://github.com/Monestar313/todo-app.git

# Push to GitHub
git push -u origin main
```

**If it asks for credentials:**
- Username: `Monestar313`
- Password: Use a **Personal Access Token** (not your password)
  - Create token here: https://github.com/settings/tokens
  - Click "Generate new token (classic)"
  - Give it a name, select "repo" scope
  - Copy the token and use it as password

---

## STEP 2: Deploy Backend on Render

### A. Sign Up on Render

1. Go to: https://render.com/signup
2. Click "**Sign up with GitHub**" (easiest way!)
3. Authorize Render to access your repositories

### B. Create Web Service

1. Click "**New +**" → "**Web Service**"
2. Find and select your `todo-app` repository
3. Click "**Connect**"

### C. Configure Service

Fill in these settings:

- **Name**: `todo-backend-monestar`
- **Root Directory**: `backend`
- **Environment**: `Node`
- **Branch**: `main`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Instance Type**: **Free** ✅

### D. Add Environment Variables

Click "**Advanced**" → Add these variables one by one:

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `MONGODB_URI` | `mongodb+srv://odoapp:JFKHKu8pVOITZSvC@cluster0.nxte6lu.mongodb.net/todoapp?retryWrites=true&w=majority&appName=Cluster0` |
| `JWT_SECRET` | `monestar-super-secret-jwt-key-min-32-characters-here-2026` |
| `JWT_REFRESH_SECRET` | `monestar-refresh-secret-min-32-characters-long-here-2026` |
| `JWT_EXPIRE` | `15m` |
| `JWT_REFRESH_EXPIRE` | `7d` |
| `PORT` | `10000` |

### E. Deploy!

1. Click "**Create Web Service**"
2. Wait 3-5 minutes (watch the logs)
3. **COPY YOUR BACKEND URL!** It will look like:
   - `https://todo-backend-monestar.onrender.com`
   - or `https://todo-backend-monestar-xxxx.onrender.com`

📝 **Write down this URL! You need it for the next step!**

---

## STEP 3: Update Frontend Configuration

### Run These Commands

After you have your Render backend URL, run:

```powershell
# Open config.js and update the API URL
# Replace YOUR_BACKEND_URL with your actual Render URL from Step 2
```

**Manually edit `config.js`:**
Change line 1 from:
```javascript
const API_URL = 'http://localhost:5000/api';
```

To (use your actual Render URL):
```javascript
const API_URL = 'https://todo-backend-monestar-xxxx.onrender.com/api';
```

**Then push the change:**
```powershell
git add config.js
git commit -m "Update API URL for production"
git push origin main
```

---

## STEP 4: Deploy Frontend on Vercel

### A. Sign Up on Vercel

1. Go to: https://vercel.com/signup
2. Click "**Continue with GitHub**"
3. Authorize Vercel

### B. Import Project

1. Click "**Add New...**" → "**Project**"
2. Find your `todo-app` repository
3. Click "**Import**"

### C. Deploy

1. **Framework Preset**: Select "**Other**"
2. **Root Directory**: Leave as `./`
3. **Build Command**: Leave empty
4. **Output Directory**: Leave empty
5. Click "**Deploy**"

### D. Get Your Link! 🎉

Wait 1-2 minutes, then you'll see:

**🌐 YOUR SHAREABLE LINK:**
```
https://todo-app-monestar313s-projects.vercel.app
```
or similar

**📝 COPY THIS LINK! This is what you share with everyone!**

---

## STEP 5: Configure CORS (Final Step!)

### Update Backend to Allow Your Frontend

1. Go back to **Render dashboard**
2. Open your `todo-backend-monestar` service
3. Click "**Environment**" tab
4. Click "**Add Environment Variable**"
5. Add:
   - **Key**: `ALLOWED_ORIGINS`
   - **Value**: Your Vercel URL (e.g., `https://todo-app-monestar313s-projects.vercel.app`)
6. Click "**Save Changes**"
7. Wait 30 seconds for restart

---

## 🎉 YOU'RE DONE!

### Test Your App:

1. Open your Vercel URL
2. Click "Register"
3. Create an account
4. Add some tasks
5. **Share the link with anyone!** ✨

### Your Live App:
```
Frontend: https://todo-app-[your-url].vercel.app
Backend: https://todo-backend-monestar.onrender.com
```

---

## 🆘 If Something Goes Wrong:

**Let me know:**
- Which step you're on
- What error you see
- Screenshot if possible

I'll help you fix it immediately! 💪

---

Good luck, Monestar313! 🚀
