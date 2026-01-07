# Quick Git Setup Script
# Run this to initialize your repository

Write-Host "🚀 Setting up Git repository..." -ForegroundColor Cyan

# Initialize git
git init

# Create .gitignore if it doesn't exist
if (-not (Test-Path ".gitignore")) {
    @"
node_modules/
.env
.DS_Store
*.log
"@ | Out-File -FilePath ".gitignore" -Encoding UTF8
}

# Add all files
Write-Host "📦 Adding files..." -ForegroundColor Yellow
git add .

# Commit
Write-Host "💾 Creating initial commit..." -ForegroundColor Yellow
git commit -m "Initial commit - Todo App with authentication"

# Create main branch
git branch -M main

Write-Host ""
Write-Host "✅ Git repository initialized!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 NEXT STEPS:" -ForegroundColor Cyan
Write-Host "1. Create a repository on GitHub: https://github.com/new" -ForegroundColor White
Write-Host "   - Name it: todo-app" -ForegroundColor White
Write-Host "   - Make it PUBLIC" -ForegroundColor White
Write-Host "   - DO NOT initialize with README" -ForegroundColor White
Write-Host ""
Write-Host "2. Then run these commands (replace YOUR_USERNAME):" -ForegroundColor White
Write-Host "   git remote add origin https://github.com/YOUR_USERNAME/todo-app.git" -ForegroundColor Yellow
Write-Host "   git push -u origin main" -ForegroundColor Yellow
Write-Host ""
