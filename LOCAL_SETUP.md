# Local Development Setup Guide

This guide will help you set up and run the PicTime platform locally on your machine.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18.x or higher ([Download](https://nodejs.org/))
- **PostgreSQL** 14+ ([Download](https://www.postgresql.org/download/))
- **npm** or **yarn** (comes with Node.js)
- **Git** (optional, for cloning the repository)

## Step 1: Clone/Download the Project

If you have the project in a Git repository:
```bash
git clone <your-repository-url>
cd pictime
```

Or if you already have the project files, navigate to the project directory:
```bash
cd pictime
```

## Step 2: Install Dependencies

Install all required npm packages:

```bash
npm install
```

This will install all dependencies including:
- Next.js and React
- Prisma ORM
- TypeScript
- TailwindCSS
- And all other required packages

**Expected time:** 2-5 minutes depending on your internet connection.

## Step 3: Set Up PostgreSQL Database

### Option A: Local PostgreSQL Installation

1. **Install PostgreSQL** (if not already installed)
   - Windows: Download from [postgresql.org](https://www.postgresql.org/download/windows/)
   - macOS: `brew install postgresql` or download from website
   - Linux: `sudo apt-get install postgresql` (Ubuntu/Debian)

2. **Start PostgreSQL service**
   - Windows: Start PostgreSQL service from Services
   - macOS: `brew services start postgresql`
   - Linux: `sudo systemctl start postgresql`

3. **Create database**
   ```bash
   # Connect to PostgreSQL
   psql -U postgres
   
   # Create database
   CREATE DATABASE pictime;
   
   # Exit psql
   \q
   ```

### Option B: Docker PostgreSQL (Recommended for Easy Setup)

1. **Run PostgreSQL in Docker:**
   ```bash
   docker run --name pictime-postgres \
     -e POSTGRES_PASSWORD=postgres \
     -e POSTGRES_DB=pictime \
     -p 5432:5432 \
     -d postgres:15
   ```

2. **Verify it's running:**
   ```bash
   docker ps
   ```

### Option C: Cloud Database (Supabase, Railway, etc.)

Use a cloud PostgreSQL service:
- **Supabase**: Free tier available at [supabase.com](https://supabase.com)
- **Railway**: Free tier at [railway.app](https://railway.app)
- **Neon**: Free tier at [neon.tech](https://neon.tech)

Get your connection string from the service dashboard.

## Step 4: Configure Environment Variables

1. **Copy the example environment file:**
   ```bash
   cp .env.example .env
   ```

2. **Edit `.env` file** with your configuration:

   ```env
   # Database - Update with your PostgreSQL connection string
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/pictime?schema=public"
   
   # JWT Secret - Generate a secure random string
   # You can generate one: openssl rand -base64 32
   JWT_SECRET="your-super-secret-jwt-key-change-in-production-min-32-chars"
   
   # AWS S3 (Optional for local development)
   # Leave these empty or use placeholder values for local dev
   # The seed script will work without S3
   AWS_ACCESS_KEY_ID=""
   AWS_SECRET_ACCESS_KEY=""
   AWS_REGION="us-east-1"
   AWS_S3_BUCKET="pictime-dev"
   AWS_S3_ENDPOINT=""
   
   # Application URL
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   ```

   **Important Notes:**
   - Update `DATABASE_URL` with your actual PostgreSQL credentials
   - Generate a secure `JWT_SECRET` (minimum 32 characters)
   - S3 credentials are optional for local development (seed script uses placeholder URLs)

## Step 5: Set Up Database Schema

Generate Prisma Client and create database tables:

```bash
# Generate Prisma Client
npm run db:generate

# Create database tables (migrate)
npm run db:migrate
```

When prompted for a migration name, enter: `init`

**Alternative:** If you prefer to push schema without migrations:
```bash
npm run db:push
```

**Expected output:**
```
✔ Generated Prisma Client
✔ Applied migration
```

## Step 6: Seed the Database

Populate the database with sample data:

```bash
npm run db:seed
```

This will create:
- ✅ 1 photographer account (email: `photographer@example.com`, password: `password123`)
- ✅ 1 demo gallery
- ✅ 6 sample photos
- ✅ Demo favorites and selections

**Expected output:**
```
🌱 Starting database seed...
🧹 Cleaning existing data...
👤 Creating photographer account...
✅ Created photographer: photographer@example.com
📸 Creating demo gallery...
✅ Created gallery: Wedding Photography - Sarah & John
🖼️  Creating sample photos...
✅ Created 6 sample photos
💝 Creating demo client interactions...
✅ Created demo favorites and selections

✨ Seed completed successfully!
```

## Step 7: Start the Development Server

Start the Next.js development server:

```bash
npm run dev
```

**Expected output:**
```
▲ Next.js 14.2.5
- Local:        http://localhost:3000
- Ready in 2.5s
```

The server will start on **http://localhost:3000**

## Step 8: Access the Application

### Photographer Dashboard

1. **Open your browser** and navigate to:
   ```
   http://localhost:3000
   ```
   You'll be redirected to the login page.

2. **Login with demo credentials:**
   - Email: `photographer@example.com`
   - Password: `password123`

3. **Dashboard Features:**
   - View all galleries
   - Create new galleries
   - Upload photos
   - View client activity (favorites, selections)
   - Export client selections

### Client Gallery View

1. **Access the demo gallery:**
   ```
   http://localhost:3000/gallery/wedding-sarah-john-2024
   ```

2. **Client Features:**
   - Browse photos in masonry layout
   - Mark favorites (heart icon)
   - Select photos (checkmark)
   - Submit final selection
   - Download selected photos

## Common Commands

### Database Management

```bash
# Generate Prisma Client (after schema changes)
npm run db:generate

# Create new migration
npm run db:migrate

# Push schema changes (without migration)
npm run db:push

# Open Prisma Studio (database GUI)
npm run db:studio

# Reset database and reseed
npm run db:reset
```

### Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## Troubleshooting

### Database Connection Issues

**Error:** `Can't reach database server`

**Solutions:**
1. Verify PostgreSQL is running:
   ```bash
   # Check PostgreSQL status
   psql -U postgres -c "SELECT version();"
   ```

2. Check connection string in `.env`:
   - Verify username, password, host, port, and database name
   - Ensure database exists

3. Check firewall settings (if using remote database)

### Port Already in Use

**Error:** `Port 3000 is already in use`

**Solutions:**
1. Stop the process using port 3000:
   ```bash
   # Find process
   lsof -i :3000
   # Kill process (replace PID)
   kill -9 <PID>
   ```

2. Or use a different port:
   ```bash
   PORT=3001 npm run dev
   ```

### Prisma Client Not Generated

**Error:** `@prisma/client did not initialize yet`

**Solution:**
```bash
npm run db:generate
```

### Module Not Found Errors

**Error:** `Cannot find module '...'`

**Solution:**
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### S3 Upload Errors (Local Development)

**Note:** For local development, you can skip S3 setup. The seed script uses placeholder URLs. When uploading photos through the UI, you'll need S3 configured or use a local S3 alternative:

**Option 1: LocalStack (S3 Emulator)**
```bash
docker run --name localstack -d -p 4566:4566 localstack/localstack
```

Then set in `.env`:
```env
AWS_S3_ENDPOINT="http://localhost:4566"
AWS_ACCESS_KEY_ID="test"
AWS_SECRET_ACCESS_KEY="test"
AWS_REGION="us-east-1"
AWS_S3_BUCKET="pictime-dev"
```

**Option 2: MinIO (S3-Compatible)**
```bash
docker run --name minio -d -p 9000:9000 -p 9001:9001 \
  -e MINIO_ROOT_USER=minioadmin \
  -e MINIO_ROOT_PASSWORD=minioadmin \
  minio/minio server /data --console-address ":9001"
```

## Project Structure

```
pictime/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── dashboard/         # Photographer dashboard
│   ├── gallery/           # Client gallery viewer
│   └── login/             # Authentication pages
├── components/            # React components
│   ├── dashboard/         # Dashboard components
│   ├── gallery/           # Gallery components
│   └── ui/                # UI components
├── lib/                   # Utility libraries
│   ├── auth.ts            # Authentication
│   ├── db.ts              # Database client
│   └── storage.ts         # S3 storage
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Seed script
├── .env.example           # Environment variables template
└── package.json           # Dependencies and scripts
```

## Next Steps

After successful setup:

1. **Explore the Dashboard:**
   - Create a new gallery
   - Upload photos (requires S3 setup)
   - View client activity

2. **Test Client Features:**
   - Open gallery link
   - Mark favorites
   - Select photos
   - Submit selection
   - Download photos

3. **Customize:**
   - Modify gallery styling
   - Add custom features
   - Configure S3 for photo uploads

4. **Deploy:**
   - See `DEPLOYMENT.md` for production deployment guide

## Getting Help

If you encounter issues:

1. Check the error message carefully
2. Review the troubleshooting section above
3. Verify all prerequisites are installed
4. Ensure environment variables are correct
5. Check database connection

## Quick Reference

```bash
# Complete setup from scratch
npm install
cp .env.example .env
# Edit .env with your database URL
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev

# Access:
# - Dashboard: http://localhost:3000/login
# - Demo Gallery: http://localhost:3000/gallery/wedding-sarah-john-2024
# - Login: photographer@example.com / password123
```

Happy coding! 🚀
