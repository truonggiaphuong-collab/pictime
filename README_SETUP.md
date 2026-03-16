# Quick Setup - Run Immediately

## One Command Setup

Simply run:

```bash
npm run setup
```

This single command will:
1. ✅ Check if Node.js is installed (shows instructions if missing)
2. ✅ Install all dependencies automatically
3. ✅ Create `.env` file with SQLite configuration
4. ✅ Set up database (SQLite - no PostgreSQL needed!)
5. ✅ Run migrations
6. ✅ Seed database with demo data:
   - 1 photographer account (admin@test.com / 123456)
   - 2 demo galleries
   - 40 photos total (20 per gallery)
7. ✅ Start development server

## What You Get

After running `npm run setup`, you'll have:

- **Local URL**: http://localhost:3000
- **Dashboard**: http://localhost:3000/dashboard
- **Gallery 1**: http://localhost:3000/gallery/wedding-sarah-john-2024
- **Gallery 2**: http://localhost:3000/gallery/portrait-spring-2024

**Login Credentials:**
- Email: `admin@test.com`
- Password: `123456`

## Requirements

- **Node.js 18+** (the script will check and show instructions if missing)
- That's it! No PostgreSQL, no S3 needed for local development.

## Manual Setup (if needed)

If you prefer manual setup:

```bash
# 1. Install dependencies
npm install

# 2. Create .env (already done if you ran setup)
# DATABASE_URL="file:./dev.db"
# JWT_SECRET="devsecret"

# 3. Generate Prisma Client
npm run db:generate

# 4. Create database
npm run db:push

# 5. Seed database
npm run db:seed

# 6. Start server
npm run dev
```

## File Storage

- **Local Development**: Images stored in `/uploads` directory
- **Production**: Configure S3 in `.env` for cloud storage

## Troubleshooting

**Node.js not found?**
- Install from https://nodejs.org/
- Or use nvm: `nvm install 18`

**Port 3000 in use?**
- Stop other processes or use: `PORT=3001 npm run dev`

**Database errors?**
- Delete `dev.db` and run `npm run db:push` again

That's it! Open http://localhost:3000 and start testing! 🚀
