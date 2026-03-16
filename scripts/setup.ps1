# PicTime Local Setup Script (PowerShell)
# This script automates the initial setup process for Windows

Write-Host "🚀 PicTime Local Setup Script" -ForegroundColor Cyan
Write-Host "==============================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
try {
    $nodeVersion = node -v
    Write-Host "✅ Node.js $nodeVersion detected" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js is not installed. Please install Node.js 18+ first." -ForegroundColor Red
    exit 1
}

# Check Node.js version
$nodeMajorVersion = (node -v).Substring(1).Split('.')[0]
if ([int]$nodeMajorVersion -lt 18) {
    Write-Host "❌ Node.js version 18+ is required. Current version: $(node -v)" -ForegroundColor Red
    exit 1
}

# Check if PostgreSQL is accessible
try {
    psql --version | Out-Null
    Write-Host "✅ PostgreSQL detected" -ForegroundColor Green
} catch {
    Write-Host "⚠️  PostgreSQL not found in PATH. Make sure PostgreSQL is installed and running." -ForegroundColor Yellow
}

# Step 1: Install dependencies
Write-Host ""
Write-Host "📦 Step 1: Installing dependencies..." -ForegroundColor Cyan
if (-not (Test-Path "node_modules")) {
    npm install
    Write-Host "✅ Dependencies installed" -ForegroundColor Green
} else {
    Write-Host "⚠️  node_modules exists. Skipping npm install." -ForegroundColor Yellow
    Write-Host "   Run 'npm install' manually if needed."
}

# Step 2: Setup environment file
Write-Host ""
Write-Host "⚙️  Step 2: Setting up environment variables..." -ForegroundColor Cyan
if (-not (Test-Path ".env")) {
    Copy-Item .env.example .env
    Write-Host "✅ Created .env file from .env.example" -ForegroundColor Green
    Write-Host "⚠️  Please edit .env file and configure:" -ForegroundColor Yellow
    Write-Host "   - DATABASE_URL (your PostgreSQL connection string)"
    Write-Host "   - JWT_SECRET (generate with: openssl rand -base64 32)"
} else {
    Write-Host "⚠️  .env file already exists. Skipping." -ForegroundColor Yellow
}

# Step 3: Generate Prisma Client
Write-Host ""
Write-Host "🗄️  Step 3: Generating Prisma Client..." -ForegroundColor Cyan
npm run db:generate
Write-Host "✅ Prisma Client generated" -ForegroundColor Green

# Step 4: Database migration
Write-Host ""
Write-Host "📊 Step 4: Running database migrations..." -ForegroundColor Cyan
$migrate = Read-Host "Do you want to run database migrations? (y/n)"
if ($migrate -eq "y" -or $migrate -eq "Y") {
    npm run db:migrate
    Write-Host "✅ Database migrated" -ForegroundColor Green
} else {
    Write-Host "⚠️  Skipping database migration" -ForegroundColor Yellow
    Write-Host "   Run 'npm run db:migrate' manually when ready."
}

# Step 5: Seed database
Write-Host ""
Write-Host "🌱 Step 5: Seeding database..." -ForegroundColor Cyan
$seed = Read-Host "Do you want to seed the database with sample data? (y/n)"
if ($seed -eq "y" -or $seed -eq "Y") {
    npm run db:seed
    Write-Host "✅ Database seeded" -ForegroundColor Green
} else {
    Write-Host "⚠️  Skipping database seed" -ForegroundColor Yellow
    Write-Host "   Run 'npm run db:seed' manually when ready."
}

# Summary
Write-Host ""
Write-Host "==============================" -ForegroundColor Cyan
Write-Host "✨ Setup Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:"
Write-Host "1. Edit .env file with your database credentials"
Write-Host "2. Run 'npm run db:migrate' if you skipped it"
Write-Host "3. Run 'npm run db:seed' if you skipped it"
Write-Host "4. Start the development server:"
Write-Host "   npm run dev" -ForegroundColor Green
Write-Host ""
Write-Host "Access the application:"
Write-Host "  - Dashboard: http://localhost:3000/login"
Write-Host "  - Demo Gallery: http://localhost:3000/gallery/wedding-sarah-john-2024"
Write-Host "  - Login: photographer@example.com / password123"
Write-Host ""
