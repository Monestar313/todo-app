@echo off
cd /d "%~dp0"
:start
node server.js
echo Server crashed, restarting in 2 seconds...
timeout /t 2 /nobreak >nul
goto start
