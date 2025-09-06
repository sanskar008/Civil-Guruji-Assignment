#!/bin/bash

# Lead Management System Setup Script
echo "🚀 Setting up Lead Management System..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16+ and try again."
    exit 1
fi

# Check if MongoDB is installed or running
if ! command -v mongod &> /dev/null; then
    echo "⚠️  MongoDB is not installed. Please install MongoDB or use MongoDB Atlas."
    echo "   You can use MongoDB Atlas (cloud) by updating the MONGODB_URI in backend/.env"
fi

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend
npm install

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd ../frontend
npm install

# Copy environment file
echo "⚙️  Setting up environment variables..."
cd ../backend
cp .env.example .env
echo "✅ Environment file created. Please update MongoDB connection string if needed."

echo ""
echo "✅ Setup complete! "
echo ""
echo "🔧 To start the application:"
echo "   1. Start MongoDB (if running locally)"
echo "   2. Start backend:  cd backend && npm run dev"
echo "   3. Start frontend: cd frontend && npm start"
echo ""
echo "🌐 The application will be available at:"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:5000"
echo ""
