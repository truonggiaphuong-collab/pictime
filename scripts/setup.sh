#!/bin/bash

# PicTime Local Setup Script
# This script automates the initial setup process

set -e  # Exit on error

echo "🚀 PicTime Local Setup Script"
echo "=============================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed. Please install Node.js 18+ first.${NC}"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo -e "${RED}❌ Node.js version 18+ is required. Current version: $(node -v)${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Node.js $(node -v) detected${NC}"

# Check if PostgreSQL is accessible
if command -v psql &> /dev/null; then
    echo -e "${GREEN}✅ PostgreSQL detected${NC}"
else
    echo -e "${YELLOW}⚠️  PostgreSQL not found in PATH. Make sure PostgreSQL is installed and running.${NC}"
fi

# Step 1: Install dependencies
echo ""
echo "📦 Step 1: Installing dependencies..."
if [ ! -d "node_modules" ]; then
    npm install
    echo -e "${GREEN}✅ Dependencies installed${NC}"
else
    echo -e "${YELLOW}⚠️  node_modules exists. Skipping npm install.${NC}"
    echo "   Run 'npm install' manually if needed."
fi

# Step 2: Setup environment file
echo ""
echo "⚙️  Step 2: Setting up environment variables..."
if [ ! -f ".env" ]; then
    cp .env.example .env
    echo -e "${GREEN}✅ Created .env file from .env.example${NC}"
    echo -e "${YELLOW}⚠️  Please edit .env file and configure:${NC}"
    echo "   - DATABASE_URL (your PostgreSQL connection string)"
    echo "   - JWT_SECRET (generate with: openssl rand -base64 32)"
else
    echo -e "${YELLOW}⚠️  .env file already exists. Skipping.${NC}"
fi

# Step 3: Generate Prisma Client
echo ""
echo "🗄️  Step 3: Generating Prisma Client..."
npm run db:generate
echo -e "${GREEN}✅ Prisma Client generated${NC}"

# Step 4: Database migration
echo ""
echo "📊 Step 4: Running database migrations..."
read -p "Do you want to run database migrations? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    npm run db:migrate
    echo -e "${GREEN}✅ Database migrated${NC}"
else
    echo -e "${YELLOW}⚠️  Skipping database migration${NC}"
    echo "   Run 'npm run db:migrate' manually when ready."
fi

# Step 5: Seed database
echo ""
echo "🌱 Step 5: Seeding database..."
read -p "Do you want to seed the database with sample data? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    npm run db:seed
    echo -e "${GREEN}✅ Database seeded${NC}"
else
    echo -e "${YELLOW}⚠️  Skipping database seed${NC}"
    echo "   Run 'npm run db:seed' manually when ready."
fi

# Summary
echo ""
echo "=============================="
echo -e "${GREEN}✨ Setup Complete!${NC}"
echo ""
echo "Next steps:"
echo "1. Edit .env file with your database credentials"
echo "2. Run 'npm run db:migrate' if you skipped it"
echo "3. Run 'npm run db:seed' if you skipped it"
echo "4. Start the development server:"
echo "   ${GREEN}npm run dev${NC}"
echo ""
echo "Access the application:"
echo "  - Dashboard: http://localhost:3000/login"
echo "  - Demo Gallery: http://localhost:3000/gallery/wedding-sarah-john-2024"
echo "  - Login: photographer@example.com / password123"
echo ""
