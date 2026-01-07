@echo off
echo.
echo ========================================
echo   TO-DO APP BACKEND - QUICK START
echo ========================================
echo.

:: Check if Node.js is installed
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ? ERROR: Node.js is not installed!
    echo.
    echo Please install Node.js from: https://nodejs.org
    echo.
    pause
    exit /b 1
)

echo ? Node.js found: 
node --version
echo.

:: Navigate to backend directory
cd /d "%~dp0"

:: Check if node_modules exists
if not exist "node_modules\" (
    echo ?? Installing dependencies...
    echo This will take 2-3 minutes...
    echo.
    call npm install
    echo.
)

:: Check if .env exists
if not exist ".env" (
    echo.
    echo ??  WARNING: .env file not found!
    echo.
    echo Creating basic .env file for testing...
    echo PORT=5000 > .env
    echo NODE_ENV=development >> .env
    echo JWT_SECRET=development-secret-key-change-in-production-minimum-32-characters >> .env
    echo JWT_REFRESH_SECRET=development-refresh-secret-key-change-in-production-minimum-32 >> .env
    echo.
    echo ? Created .env file (basic setup)
    echo.
    echo ?? IMPORTANT: For production, setup MongoDB Atlas!
    echo    See README.md for instructions.
    echo.
)

echo.
echo ?? Starting server...
echo.
echo Server will start on: http://localhost:5000
echo Press Ctrl+C to stop
echo.
echo ========================================
echo.

:: Start the server
node server.js

pause
