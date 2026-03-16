#!/usr/bin/env node

const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
  blue: '\x1b[34m',
}

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`)
}

function checkNode() {
  try {
    const version = execSync('node --version', { encoding: 'utf-8' }).trim()
    const majorVersion = parseInt(version.replace('v', '').split('.')[0])
    
    if (majorVersion < 18) {
      log(`❌ Node.js 18+ is required. Current version: ${version}`, 'red')
      log('\n📥 Please install Node.js 18 or higher:', 'yellow')
      log('   Visit: https://nodejs.org/', 'cyan')
      process.exit(1)
    }
    
    log(`✅ Node.js ${version} detected`, 'green')
    return true
  } catch (error) {
    log('❌ Node.js is not installed!', 'red')
    log('\n📥 Please install Node.js 18 or higher:', 'yellow')
    log('   Visit: https://nodejs.org/', 'cyan')
    log('   Or use a version manager like nvm:', 'yellow')
    log('   nvm install 18', 'cyan')
    process.exit(1)
  }
}

function installDependencies() {
  log('\n📦 Installing dependencies...', 'cyan')
  try {
    execSync('npm install', { stdio: 'inherit' })
    log('✅ Dependencies installed', 'green')
  } catch (error) {
    log('❌ Failed to install dependencies', 'red')
    process.exit(1)
  }
}

function createEnvFile() {
  log('\n⚙️  Creating .env file...', 'cyan')
  const envPath = path.join(process.cwd(), '.env')
  
  if (fs.existsSync(envPath)) {
    log('⚠️  .env file already exists, skipping...', 'yellow')
    return
  }

  const envContent = `# Database (SQLite for local development)
DATABASE_URL="file:./dev.db"

# JWT Secret (change in production!)
JWT_SECRET="devsecret"

# AWS S3 (optional - leave empty for local file storage)
AWS_ACCESS_KEY_ID=""
AWS_SECRET_ACCESS_KEY=""
AWS_REGION="us-east-1"
AWS_S3_BUCKET=""
AWS_S3_ENDPOINT=""

# Application URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Client Session (optional)
CLIENT_SESSION_SECRET="dev-client-secret"
`

  fs.writeFileSync(envPath, envContent)
  log('✅ Created .env file', 'green')
}

function generatePrismaClient() {
  log('\n🗄️  Generating Prisma Client...', 'cyan')
  try {
    execSync('npm run db:generate', { stdio: 'inherit' })
    log('✅ Prisma Client generated', 'green')
  } catch (error) {
    log('❌ Failed to generate Prisma Client', 'red')
    process.exit(1)
  }
}

function runMigrations() {
  log('\n📊 Running database migrations...', 'cyan')
  try {
    execSync('npm run db:push', { stdio: 'inherit' })
    log('✅ Database migrated', 'green')
  } catch (error) {
    log('❌ Failed to run migrations', 'red')
    process.exit(1)
  }
}

function seedDatabase() {
  log('\n🌱 Seeding database...', 'cyan')
  try {
    execSync('npm run db:seed', { stdio: 'inherit' })
    log('✅ Database seeded', 'green')
  } catch (error) {
    log('❌ Failed to seed database', 'red')
    process.exit(1)
  }
}

function createUploadsDir() {
  log('\n📁 Creating uploads directory...', 'cyan')
  const uploadsDir = path.join(process.cwd(), 'uploads')
  const subdirs = ['photos', 'thumbnails', 'previews']
  
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true })
    subdirs.forEach(subdir => {
      fs.mkdirSync(path.join(uploadsDir, subdir), { recursive: true })
    })
    log('✅ Uploads directory created', 'green')
  } else {
    log('⚠️  Uploads directory already exists', 'yellow')
  }
}

function printInstructions() {
  log('\n' + '='.repeat(60), 'cyan')
  log('✨ Setup Complete!', 'green')
  log('='.repeat(60), 'cyan')
  log('\n🚀 Starting development server...', 'blue')
  log('\n📋 Access URLs:', 'cyan')
  log('   Local URL:        http://localhost:3000', 'green')
  log('   Dashboard URL:    http://localhost:3000/dashboard', 'green')
  log('   Gallery 1 URL:    http://localhost:3000/gallery/wedding-sarah-john-2024', 'green')
  log('   Gallery 2 URL:    http://localhost:3000/gallery/portrait-spring-2024', 'green')
  log('\n🔐 Login Credentials:', 'cyan')
  log('   Email:    admin@test.com', 'yellow')
  log('   Password: 123456', 'yellow')
  log('\n💡 Tips:', 'cyan')
  log('   - Open http://localhost:3000 in your browser', 'yellow')
  log('   - Login to access the photographer dashboard', 'yellow')
  log('   - View galleries to test client features', 'yellow')
  log('\n' + '='.repeat(60), 'cyan')
}

function main() {
  log('🚀 PicTime Local Setup', 'cyan')
  log('='.repeat(60), 'cyan')
  
  // Step 1: Check Node.js
  checkNode()
  
  // Step 2: Install dependencies
  if (!fs.existsSync(path.join(process.cwd(), 'node_modules'))) {
    installDependencies()
  } else {
    log('\n⚠️  node_modules exists, skipping npm install...', 'yellow')
    log('   Run "npm install" manually if needed', 'yellow')
  }
  
  // Step 3: Create .env file
  createEnvFile()
  
  // Step 4: Generate Prisma Client
  generatePrismaClient()
  
  // Step 5: Create uploads directory
  createUploadsDir()
  
  // Step 6: Run migrations
  runMigrations()
  
  // Step 7: Seed database
  seedDatabase()
  
  // Step 8: Print instructions
  printInstructions()
  
  // Step 9: Start dev server
  log('\n🌐 Starting Next.js development server...\n', 'blue')
  try {
    execSync('npm run dev', { stdio: 'inherit' })
  } catch (error) {
    // Server will keep running, this is expected
  }
}

main()
