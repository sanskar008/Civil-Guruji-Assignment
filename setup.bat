@echo off
echo 🚀 Setting up Lead Management System...

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js 16+ and try again.
    pause
    exit /b 1
)

REM Check if MongoDB is installed
mongod --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  MongoDB is not installed. Please install MongoDB or use MongoDB Atlas.
    echo    You can use MongoDB Atlas (cloud) by updating the MONGODB_URI in backend\.env
)

REM Install backend dependencies
echo 📦 Installing backend dependencies...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install backend dependencies
    pause
    exit /b 1
)

REM Install frontend dependencies
echo 📦 Installing frontend dependencies...
cd ..\frontend
call npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install frontend dependencies
    pause
    exit /b 1
)

REM Copy environment file
echo ⚙️  Setting up environment variables...
cd ..\backend
copy .env.example .env >nul
echo ✅ Environment file created. Please update MongoDB connection string if needed.

echo.
echo ✅ Setup complete! 
echo.
echo 🔧 To start the application:
echo    1. Start MongoDB (if running locally)
echo    2. Start backend:  cd backend ^&^& npm run dev
echo    3. Start frontend: cd frontend ^&^& npm start
echo.
echo 🌐 The application will be available at:
echo    Frontend: http://localhost:3000
echo    Backend:  http://localhost:5000
echo.
pause
