# Local Setup Checklist

Use this checklist to ensure you've completed all setup steps:

## ✅ Prerequisites

- [ ] Node.js 18+ installed (`node --version`)
- [ ] PostgreSQL installed and running (`psql --version`)
- [ ] npm or yarn installed (`npm --version`)

## ✅ Project Setup

- [ ] Project files downloaded/cloned
- [ ] Navigated to project directory
- [ ] Dependencies installed (`npm install`)

## ✅ Database Setup

- [ ] PostgreSQL database created
- [ ] Database connection verified
- [ ] `.env` file created from `.env.example`
- [ ] `DATABASE_URL` configured in `.env`
- [ ] Prisma Client generated (`npm run db:generate`)
- [ ] Database migrated (`npm run db:migrate`)
- [ ] Database seeded (`npm run db:seed`)

## ✅ Environment Configuration

- [ ] `DATABASE_URL` set correctly
- [ ] `JWT_SECRET` set (min 32 characters)
- [ ] `NEXT_PUBLIC_APP_URL` set to `http://localhost:3000`
- [ ] S3 credentials configured (optional for local dev)

## ✅ Verification

- [ ] Development server starts (`npm run dev`)
- [ ] Can access http://localhost:3000
- [ ] Can login with demo credentials
- [ ] Dashboard loads correctly
- [ ] Demo gallery accessible
- [ ] No console errors

## ✅ Test Features

- [ ] Login works
- [ ] Dashboard displays galleries
- [ ] Can view demo gallery
- [ ] Can mark favorites
- [ ] Can select photos
- [ ] Can submit selection
- [ ] Can download photos (if S3 configured)

## 🎉 Ready to Develop!

Once all items are checked, you're ready to start developing!
