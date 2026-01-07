# 🚀 GitHub Pages Deployment Guide

## Quick Deployment Steps

### 1. Create GitHub Repository

\\\ash
# Navigate to your project folder
cd todo-app

# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: To-Do List App with authentication"

# Create repository on GitHub (go to github.com)
# Then link it:
git remote add origin https://github.com/YOUR_USERNAME/todo-app.git

# Push to GitHub
git branch -M main
git push -u origin main
\\\

### 2. Enable GitHub Pages

1. Go to your repository on GitHub
2. Click **Settings** tab
3. Scroll down to **Pages** section (left sidebar)
4. Under **Source**, select:
   - Branch: \main\
   - Folder: \/ (root)\
5. Click **Save**
6. Wait 1-2 minutes for deployment

### 3. Access Your App

Your app will be live at:
\\\
https://YOUR_USERNAME.github.io/todo-app/login.html
\\\

**Important**: Make sure to use \/login.html\ as the entry point!

---

## Alternative: Set index.html as Entry Point

If you want \https://YOUR_USERNAME.github.io/todo-app/\ to work directly:

### Option A: Rename Files
1. Rename \login.html\ to \index.html\
2. Rename current \index.html\ to \pp.html\
3. Update all links in JavaScript files:
   - In \uth.js\: Change \'index.html'\ to \'app.html'\
   - In \script.js\: Change \'login.html'\ to \'index.html'\

### Option B: Create index.html Redirect
Create a new \index.html\ that redirects:

\\\html
<!DOCTYPE html>
<html>
<head>
    <meta http-equiv="refresh" content="0;url=login.html">
</head>
<body>
    <p>Redirecting...</p>
</body>
</html>
\\\

---

## Troubleshooting

### Issue: Page Not Found (404)
- Wait 2-3 minutes after enabling Pages
- Check that files are in the root directory
- Verify branch name is correct (main or master)
- Make sure \login.html\ exists

### Issue: Blank Page
- Check browser console for errors (F12)
- Verify all file paths are correct
- Ensure JavaScript files are loading

### Issue: Features Not Working
- Clear browser cache (Ctrl+Shift+Delete)
- Check LocalStorage is enabled in browser
- Try incognito/private mode

---

## Custom Domain (Optional)

1. Buy a domain (e.g., from Namecheap, GoDaddy)
2. Add CNAME file to repository:
   \\\
   yourdomain.com
   \\\
3. Configure DNS settings at your domain provider:
   - Type: CNAME
   - Name: www
   - Value: YOUR_USERNAME.github.io
4. Wait for DNS propagation (can take 24-48 hours)

---

## Updating Your Deployed App

\\\ash
# Make changes to your code
# Then:
git add .
git commit -m "Description of changes"
git push origin main

# GitHub Pages will auto-deploy in 1-2 minutes
\\\

---

## Alternative Hosting Platforms

### Netlify (Easier than GitHub Pages)
1. Go to netlify.com
2. Sign up (free)
3. Drag and drop your \	odo-app\ folder
4. Done! Instant deployment with HTTPS

### Vercel
1. Go to vercel.com
2. Sign up with GitHub
3. Import repository
4. Auto-deploy on every push

### Firebase Hosting
\\\ash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
\\\

---

## Performance Tips

- GitHub Pages is fast and free
- Has CDN (Content Delivery Network)
- Supports HTTPS automatically
- Great for static sites like this

---

Need help? Check GitHub Pages documentation: https://pages.github.com
