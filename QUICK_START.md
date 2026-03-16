# Quick Start Guide

Get PicTime running locally in 5 minutes!

## Prerequisites

- Node.js 18+
- PostgreSQL running locally or cloud database

## Setup Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
```

Edit `.env` and set your `DATABASE_URL`:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/pictime?schema=public"
JWT_SECRET="your-random-secret-key-here-min-32-chars"
```

### 3. Setup Database
```bash
# Generate Prisma Client
npm run db:generate

# Create tables
npm run db:migrate

# Add sample data
npm run db:seed
```

### 4. Start Server
```bash
npm run dev
```

## Access the Application

- **Dashboard**: http://localhost:3000/login
  - Email: `photographer@example.com`
  - Password: `password123`

- **Demo Gallery**: http://localhost:3000/gallery/wedding-sarah-john-2024

## What's Included in Seed Data

- ✅ 1 photographer account
- ✅ 1 demo gallery
- ✅ 6 sample photos
- ✅ Demo favorites and selections

## Troubleshooting

**Database connection error?**
- Verify PostgreSQL is running
- Check DATABASE_URL in `.env`

**Port 3000 in use?**
- Stop other processes or use: `PORT=3001 npm run dev`

**Prisma errors?**
- Run: `npm run db:generate`

For detailed setup, see [LOCAL_SETUP.md](./LOCAL_SETUP.md)
