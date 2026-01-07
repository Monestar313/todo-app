@echo off
echo.
echo ========================================
echo   TO-DO APP BACKEND - AUTO START
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ? ERROR: Node.js is not installed or not in PATH!
    echo.
    echo Please:
    echo 1. Restart your computer
    echo 2. Try running this script again
    echo.
    echo If still not working:
    echo 1. Reinstall Node.js from: https://nodejs.org
    echo 2. Make sure to check "Add to PATH" during installation
    echo.
    pause
    exit /b 1
)

echo ? Node.js found!
node --version
npm --version
echo.

REM Navigate to backend directory
cd /d "%~dp0"

REM Check if node_modules exists
if not exist "node_modules\" (
    echo.
    echo ?? Installing dependencies...
    echo This will take 2-3 minutes on first run...
    echo.
    call npm install
    if %ERRORLEVEL% NEQ 0 (
        echo.
        echo ? Failed to install dependencies
        echo.
        pause
        exit /b 1
    )
    echo.
    echo ? Dependencies installed!
    echo.
)

REM Check if .env exists
if not exist ".env" (
    echo.
    echo ??  Creating configuration file...
    (
        echo PORT=5000
        echo NODE_ENV=development
        echo JWT_SECRET=dev-secret-key-please-change-in-production-minimum-32-characters-long
        echo JWT_REFRESH_SECRET=dev-refresh-secret-please-change-in-production-minimum-32-characters
        echo JWT_EXPIRE=15m
        echo JWT_REFRESH_EXPIRE=7d
        echo FRONTEND_URL=http://localhost:3000
    ) > .env
    echo ? Configuration created!
    echo.
)

echo.
echo ?? STARTING SERVER...
echo.
echo ========================================
echo   Server URL: http://localhost:5000
echo   Press Ctrl+C to stop
echo ========================================
echo.

REM Start the server
node server.js

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ? Server failed to start
    echo.
    echo Common issues:
    echo 1. Port 5000 already in use
    echo 2. Missing dependencies
    echo 3. Configuration error
    echo.
    pause
)
