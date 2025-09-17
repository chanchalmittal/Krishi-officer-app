#!/bin/bash

# AI-Powered Digital Krishi Officer - Verification Script
# This script verifies that all components are properly installed and configured

echo "🌾 കൃഷി ഓഫീസർ (Krishi Officer) - System Verification"
echo "===================================================="

# Color codes for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to print status
print_status() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✅ $2${NC}"
    else
        echo -e "${RED}❌ $2${NC}"
    fi
}

echo -e "\n📋 Checking Prerequisites..."

# Check Node.js
if command_exists node; then
    NODE_VERSION=$(node --version)
    echo -e "${GREEN}✅ Node.js: $NODE_VERSION${NC}"
    
    # Check if version is >= 16
    NODE_MAJOR=$(echo $NODE_VERSION | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_MAJOR" -ge 16 ]; then
        echo -e "${GREEN}   Version requirement met (>=16)${NC}"
    else
        echo -e "${RED}   Warning: Node.js version should be >=16${NC}"
    fi
else
    echo -e "${RED}❌ Node.js not found${NC}"
fi

# Check npm
if command_exists npm; then
    NPM_VERSION=$(npm --version)
    echo -e "${GREEN}✅ npm: v$NPM_VERSION${NC}"
else
    echo -e "${RED}❌ npm not found${NC}"
fi

# Check MongoDB
if command_exists mongod; then
    echo -e "${GREEN}✅ MongoDB (local installation found)${NC}"
elif command_exists mongo; then
    echo -e "${GREEN}✅ MongoDB (client found)${NC}"
else
    echo -e "${YELLOW}⚠️  MongoDB not found locally (Atlas connection may be used)${NC}"
fi

# Check Git
if command_exists git; then
    echo -e "${GREEN}✅ Git available${NC}"
else
    echo -e "${YELLOW}⚠️  Git not found${NC}"
fi

echo -e "\n📁 Checking Project Structure..."

# Check main directories
[ -d "frontend" ] && echo -e "${GREEN}✅ Frontend directory${NC}" || echo -e "${RED}❌ Frontend directory missing${NC}"
[ -d "backend" ] && echo -e "${GREEN}✅ Backend directory${NC}" || echo -e "${RED}❌ Backend directory missing${NC}"

# Check package.json files
[ -f "package.json" ] && echo -e "${GREEN}✅ Root package.json${NC}" || echo -e "${RED}❌ Root package.json missing${NC}"
[ -f "frontend/package.json" ] && echo -e "${GREEN}✅ Frontend package.json${NC}" || echo -e "${RED}❌ Frontend package.json missing${NC}"
[ -f "backend/package.json" ] && echo -e "${GREEN}✅ Backend package.json${NC}" || echo -e "${RED}❌ Backend package.json missing${NC}"

# Check node_modules
[ -d "node_modules" ] && echo -e "${GREEN}✅ Root dependencies installed${NC}" || echo -e "${RED}❌ Root dependencies not installed${NC}"
[ -d "frontend/node_modules" ] && echo -e "${GREEN}✅ Frontend dependencies installed${NC}" || echo -e "${RED}❌ Frontend dependencies not installed${NC}"
[ -d "backend/node_modules" ] && echo -e "${GREEN}✅ Backend dependencies installed${NC}" || echo -e "${RED}❌ Backend dependencies not installed${NC}"

echo -e "\n⚙️  Checking Configuration..."

# Check environment files
[ -f ".env.template" ] && echo -e "${GREEN}✅ Environment template${NC}" || echo -e "${RED}❌ Environment template missing${NC}"
[ -f "backend/.env" ] && echo -e "${GREEN}✅ Backend .env file${NC}" || echo -e "${YELLOW}⚠️  Backend .env file missing (copy from .env.template)${NC}"

echo -e "\n🔧 Checking Key Components..."

# Check key frontend files
FRONTEND_FILES=(
    "src/App.js"
    "src/components/ChatInterface.js"
    "src/components/UserProfile.js"
    "src/components/Header.js"
    "src/services/api.js"
)

for file in "${FRONTEND_FILES[@]}"; do
    if [ -f "frontend/$file" ]; then
        echo -e "${GREEN}✅ Frontend: $file${NC}"
    else
        echo -e "${RED}❌ Frontend: $file missing${NC}"
    fi
done

# Check key backend files
BACKEND_FILES=(
    "server.js"
    "routes/chat.js"
    "routes/user.js"
    "models/User.js"
    "models/Conversation.js"
    "services/aiService.js"
)

for file in "${BACKEND_FILES[@]}"; do
    if [ -f "backend/$file" ]; then
        echo -e "${GREEN}✅ Backend: $file${NC}"
    else
        echo -e "${RED}❌ Backend: $file missing${NC}"
    fi
done

echo -e "\n🚀 Testing Basic Commands..."

# Test if scripts can be found
if [ -f "package.json" ]; then
    if grep -q "dev" package.json; then
        echo -e "${GREEN}✅ Development script available${NC}"
    else
        echo -e "${RED}❌ Development script missing${NC}"
    fi
fi

echo -e "\n📊 Summary Report"
echo "=================="

if [ -d "frontend" ] && [ -d "backend" ] && [ -f "backend/.env" ]; then
    echo -e "${GREEN}🎉 System appears to be ready!${NC}"
    echo ""
    echo -e "${GREEN}Next steps:${NC}"
    echo "1. Update backend/.env with your API keys"
    echo "2. Start MongoDB (if using local installation)"
    echo "3. Run 'npm run dev' to start the application"
    echo ""
    echo -e "${GREEN}Access URLs:${NC}"
    echo "Frontend: http://localhost:3000"
    echo "Backend:  http://localhost:5000"
else
    echo -e "${RED}⚠️  System needs configuration${NC}"
    echo ""
    echo -e "${YELLOW}Required actions:${NC}"
    [ ! -d "frontend" ] && echo "- Run setup.sh to create project structure"
    [ ! -d "backend" ] && echo "- Run setup.sh to create project structure"
    [ ! -f "backend/.env" ] && echo "- Copy .env.template to backend/.env and configure"
fi

echo ""
echo -e "${YELLOW}💡 For help, check README.md or run: npm run dev${NC}"
echo ""
echo "🌾 Agricultural Officer - Empowering farmers with AI technology"