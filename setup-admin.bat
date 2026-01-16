@echo off
echo ========================================
echo ExamBridge Admin System - Quick Setup
echo ========================================
echo.

echo Step 1: Creating admin user...
cd server
node create-admin.js
echo.

echo Step 2: Setup complete!
echo.
echo ========================================
echo Next Steps:
echo ========================================
echo 1. Start the server:
echo    cd server
echo    npm start
echo.
echo 2. Start the frontend:
echo    npm run dev
echo.
echo 3. Login as admin:
echo    URL: http://localhost:5173/auth
echo    Email: admin@exambridge.com
echo    Password: admin123
echo.
echo 4. Create your institution:
echo    - Add colleges
echo    - Add courses
echo    - Add teachers and students
echo.
echo ========================================
pause
