# GitHub Pages Deployment Script
# Run this script to deploy your To-Do List app to GitHub Pages

Write-Host "🚀 GitHub Pages Deployment Helper" -ForegroundColor Cyan
Write-Host "=" * 70
Write-Host ""

# Check if git is installed
try {
    git --version | Out-Null
    Write-Host "✅ Git is installed" -ForegroundColor Green
} catch {
    Write-Host "❌ Git is not installed!" -ForegroundColor Red
    Write-Host "Please install Git from: https://git-scm.com/downloads"
    exit
}

Write-Host ""
Write-Host "Step 1: Initialize Git Repository" -ForegroundColor Yellow
Write-Host ""

# Check if already a git repo
if (Test-Path ".git") {
    Write-Host "✅ Git repository already initialized" -ForegroundColor Green
} else {
    $init = Read-Host "Initialize git repository? (y/n)"
    if ($init -eq "y") {
        git init
        Write-Host "✅ Git repository initialized" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "Step 2: Create GitHub Repository" -ForegroundColor Yellow
Write-Host ""
Write-Host "Please create a repository on GitHub:"
Write-Host "1. Go to: https://github.com/new"
Write-Host "2. Repository name: todo-app (or your choice)"
Write-Host "3. Keep it Public"
Write-Host "4. Do NOT add README, .gitignore, or license (we have them)"
Write-Host "5. Click 'Create repository'"
Write-Host ""
$continue = Read-Host "Have you created the GitHub repository? (y/n)"

if ($continue -eq "y") {
    Write-Host ""
    $username = Read-Host "Enter your GitHub username"
    $reponame = Read-Host "Enter your repository name (default: todo-app)"
    
    if ([string]::IsNullOrWhiteSpace($reponame)) {
        $reponame = "todo-app"
    }
    
    Write-Host ""
    Write-Host "Step 3: Add and Commit Files" -ForegroundColor Yellow
    Write-Host ""
    
    git add .
    git commit -m "Initial commit: To-Do List App with authentication and categories"
    
    Write-Host "✅ Files committed" -ForegroundColor Green
    Write-Host ""
    Write-Host "Step 4: Connect to GitHub" -ForegroundColor Yellow
    Write-Host ""
    
    git branch -M main
    git remote add origin "https://github.com/$username/$reponame.git"
    
    Write-Host "✅ Connected to GitHub repository" -ForegroundColor Green
    Write-Host ""
    Write-Host "Step 5: Push to GitHub" -ForegroundColor Yellow
    Write-Host ""
    
    try {
        git push -u origin main
        Write-Host "✅ Code pushed to GitHub!" -ForegroundColor Green
        Write-Host ""
        Write-Host "=" * 70
        Write-Host ""
        Write-Host "🎉 DEPLOYMENT SUCCESSFUL!" -ForegroundColor Green
        Write-Host ""
        Write-Host "Next Steps:" -ForegroundColor Yellow
        Write-Host "1. Go to: https://github.com/$username/$reponame/settings/pages"
        Write-Host "2. Under 'Source', select: main branch, / (root)"
        Write-Host "3. Click 'Save'"
        Write-Host "4. Wait 1-2 minutes"
        Write-Host "5. Your app will be live at:"
        Write-Host "   https://$username.github.io/$reponame/login.html" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "=" * 70
        
        # Open GitHub settings page
        $openSettings = Read-Host "Open GitHub Pages settings now? (y/n)"
        if ($openSettings -eq "y") {
            Start-Process "https://github.com/$username/$reponame/settings/pages"
        }
        
    } catch {
        Write-Host "❌ Error pushing to GitHub" -ForegroundColor Red
        Write-Host "Error: $_"
        Write-Host ""
        Write-Host "Common fixes:"
        Write-Host "- Make sure you're logged in to GitHub"
        Write-Host "- Check repository name is correct"
        Write-Host "- Verify you have permission to push"
    }
} else {
    Write-Host ""
    Write-Host "No problem! Here's what to do:" -ForegroundColor Yellow
    Write-Host "1. Create repository on GitHub"
    Write-Host "2. Run this script again"
    Write-Host "Or follow manual instructions in DEPLOYMENT.md"
}

Write-Host ""
Write-Host "Press any key to exit..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
