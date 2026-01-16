@echo off
echo Starting Exam Bridge application...
echo.

:: Get current directory
set SCRIPT_DIR=%~dp0
cd /d "%SCRIPT_DIR%"

echo Current directory: %CD%
echo.

:: Stop any running processes on port 8080 (front-end) and 3001 (back-end)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8080"') do (
  taskkill /F /PID %%a 2>nul
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3001"') do (
  taskkill /F /PID %%a 2>nul
)

:: Start the application
npm run dev:all