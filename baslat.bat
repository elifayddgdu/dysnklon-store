@echo off
cd /d "%~dp0"
if not exist node_modules call npm install
echo Site: http://localhost:3000  (kapatmak icin Ctrl+C)
call npm run dev
pause
