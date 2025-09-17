#!/bin/bash

# Agricultural Officer App - Quick Setup Script
echo "🌾 Agricultural Officer - Setting up your AI Agricultural Assistant"
echo "=================================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16+ and try again."
    echo "Download from: https://nodejs.org/"
    exit 1
fi

# Check if MongoDB is running (optional - can use MongoDB Atlas)
if ! command -v mongod &> /dev/null; then
    echo "⚠️  MongoDB not found locally. You can:"
    echo "   1. Install MongoDB locally, or"
    echo "   2. Use MongoDB Atlas (cloud database)"
    echo "   3. Update MONGODB_URI in backend/.env file"
fi

echo ""
echo "📦 Installing dependencies..."

# Install root dependencies
echo "Installing root dependencies..."
npm install

# Install frontend dependencies
echo "Installing frontend dependencies..."
cd frontend
npm install
cd ..

# Install backend dependencies
echo "Installing backend dependencies..."
cd backend
npm install
cd ..

echo ""
echo "⚙️  Setting up environment variables..."

# Copy environment example file
if [ ! -f backend/.env ]; then
    cp backend/.env.example backend/.env
    echo "✅ Created backend/.env file"
    echo "📝 Please update the following in backend/.env:"
    echo "   - MONGODB_URI (your MongoDB connection string)"
    echo "   - OPENAI_API_KEY (your OpenAI API key)"
    echo "   - EMAIL_USER and EMAIL_PASS (for escalation emails)"
    echo "   - PLANT_API_KEY (for plant disease detection)"
else
    echo "⚠️  backend/.env already exists"
fi

echo ""
echo "🚀 Setup completed!"
echo ""
echo "📋 Next steps:"
echo "1. Update backend/.env with your API keys and database URL"
echo "2. Start MongoDB (if using local installation)"
echo "3. Run 'npm run dev' to start both frontend and backend"
echo ""
echo "🌐 The application will be available at:"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:5000"
echo ""
echo "📚 Documentation: See README.md for detailed setup instructions"
echo ""
echo "🎯 To start development:"
echo "   npm run dev"
echo ""