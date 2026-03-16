# PicTime Production Deployment - Complete Guide
# ===============================================

## ✅ Step 1: Create GitHub Repository

**Action Required:**
1. Go to: https://github.com/new
2. Repository name: pictime
3. Owner: 	ruonggiaphuong-collab
4. Description: "PicTime - Professional photo gallery platform"
5. Visibility: Private or Public (your choice)
6. **IMPORTANT**: DO NOT initialize with README, .gitignore, or license
7. Click "Create repository"

**Then push your code:**
`powershell
cd c:\Users\truong.giaphuong\Desktop\pictime
git push -u origin main
`

---

## ✅ Step 2: Create Supabase Database

1. **Go to**: https://supabase.com
2. **Sign up/Login** (free account)
3. **Click "New Project"**
4. **Fill in project details:**
   - Name: pictime
   - Database Password: **Save this securely!** (you'll need it)
   - Region: Choose closest to you (e.g., Southeast Asia (Singapore))
   - Pricing Plan: Free tier is sufficient for MVP
5. **Click "Create new project"**
6. **Wait for project initialization** (~2 minutes)

7. **Get Database Connection String:**
   - Go to **Settings** → **Database**
   - Scroll to **Connection string**
   - Select **URI** tab
   - Copy the connection string
   - Format: postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres
   - **Save this - you'll need it for Vercel!**

8. **Configure Database Access:**
   - Go to **Settings** → **Database** → **Connection pooling**
   - Note the connection pooler URL (optional, for better performance)

---

## ✅ Step 3: Deploy to Vercel

1. **Go to**: https://vercel.com
2. **Sign up** with your GitHub account
3. **Click "Add New Project"**
4. **Import Git Repository:**
   - Select 	ruonggiaphuong-collab/pictime
   - Click "Import"

5. **Configure Project Settings:**
   - Framework Preset: **Next.js** (auto-detected)
   - Root Directory: ./ (default)
   - Build Command: 
pm run build (default)
   - Output Directory: .next (default)
   - Install Command: 
pm install (default)

6. **Add Environment Variables:**
   Click "Environment Variables" and add:

   `
   DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres
   `
   *(Use the connection string from Supabase)*

   `
   JWT_SECRET=[GENERATE-RANDOM-32-CHAR-STRING]
   `
   *(Generate using: openssl rand -base64 32 or any random string generator)*

   `
   NEXT_PUBLIC_APP_URL=https://[YOUR-PROJECT].vercel.app
   `
   *(Will be provided after first deployment, update after)*

   `
   AWS_ACCESS_KEY_ID=
   `
   *(Leave empty for now - S3 not required for MVP)*

   `
   AWS_SECRET_ACCESS_KEY=
   `
   *(Leave empty for now)*

   `
   AWS_REGION=us-east-1
   `

   `
   AWS_S3_BUCKET=
   `
   *(Leave empty for now)*

   `
   AWS_S3_ENDPOINT=
   `
   *(Leave empty)*

7. **Click "Deploy"**
8. **Wait for deployment** (~2-3 minutes)
9. **Copy your deployment URL** (e.g., https://pictime-abc123.vercel.app)

---

## ✅ Step 4: Update Environment Variables

After first deployment:

1. Go to Vercel Dashboard → Your Project → **Settings** → **Environment Variables**
2. Update NEXT_PUBLIC_APP_URL with your actual Vercel URL
3. **Redeploy** (Vercel will auto-redeploy when env vars change)

---

## ✅ Step 5: Run Database Migrations

**Option A: Using Vercel CLI (Recommended if you have Node.js)**

`ash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Link to your project
cd c:\Users\truong.giaphuong\Desktop\pictime
vercel link

# Pull environment variables
vercel env pull .env.local

# Run migrations
npx prisma migrate deploy

# Generate Prisma Client
npx prisma generate
`

**Option B: Using Supabase SQL Editor**

1. Go to Supabase Dashboard → **SQL Editor**
2. Create a new query
3. You'll need to manually create tables based on Prisma schema
4. Or use Prisma Studio locally with the Supabase connection string

**Option C: Create Initial Migration Locally**

`ash
# Set DATABASE_URL in .env.local
DATABASE_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT].supabase.co:5432/postgres"

# Create migration
npx prisma migrate dev --name init

# Deploy migration
npx prisma migrate deploy
`

---

## ✅ Step 6: Seed the Database

After migrations are complete:

**Option A: Using API Route (Easiest)**

1. Your app already has a seed route at /api/admin/seed
2. After deployment, call:
   `
   POST https://[YOUR-PROJECT].vercel.app/api/admin/seed
   `
3. Use curl, Postman, or browser console:
   `javascript
   fetch('https://[YOUR-PROJECT].vercel.app/api/admin/seed', {
     method: 'POST'
   }).then(r => r.json()).then(console.log)
   `

**Option B: Using Vercel CLI**

`ash
# Pull env vars
vercel env pull .env.local

# Run seed script
npx prisma db seed
`

---

## ✅ Step 7: Test Your Live Application

1. **Homepage**: https://[YOUR-PROJECT].vercel.app
2. **Dashboard**: https://[YOUR-PROJECT].vercel.app/dashboard
3. **Login**: Use seeded credentials (check seed.ts for default credentials)
4. **Test Gallery**: Create a gallery and test client view

---

## 🔒 Security Notes

**IMPORTANT**: Before going live:

1. **Protect Admin Routes**: Add authentication to /api/admin/seed and /api/admin/migrate
2. **Change Default Passwords**: Update any default credentials from seed data
3. **Set Up S3**: For production, configure AWS S3 or compatible storage
4. **Enable Rate Limiting**: Add rate limiting to API routes
5. **Set Up Monitoring**: Consider adding error tracking (Sentry)

---

## 📋 Post-Deployment Checklist

- [ ] Code pushed to GitHub
- [ ] Supabase database created and accessible
- [ ] Vercel deployment successful
- [ ] Environment variables configured
- [ ] Database migrations applied
- [ ] Database seeded with initial data
- [ ] NEXT_PUBLIC_APP_URL updated with production URL
- [ ] Test authentication flow
- [ ] Test gallery creation
- [ ] Test photo upload (if S3 configured)
- [ ] Test client gallery view
- [ ] Test favorites and selections

---

## 🚀 Your Live URL

After completing all steps, your application will be live at:

**Production URL**: https://[YOUR-PROJECT].vercel.app

*(Replace [YOUR-PROJECT] with your actual Vercel project name)*

---

## 🆘 Troubleshooting

**Build Fails:**
- Check Vercel build logs
- Ensure all environment variables are set
- Check that Prisma schema is correct

**Database Connection Issues:**
- Verify DATABASE_URL is correct
- Check Supabase project is active
- Ensure IP allowlist allows Vercel IPs (or set to allow all)

**Migration Issues:**
- Use prisma migrate deploy (not prisma migrate dev)
- Check Prisma schema matches database provider (PostgreSQL)

**Seed Fails:**
- Ensure migrations have run first
- Check seed script for errors
- Verify database connection

---

## 📞 Need Help?

- Vercel Docs: https://vercel.com/docs
- Supabase Docs: https://supabase.com/docs
- Prisma Docs: https://www.prisma.io/docs

---

**Good luck with your deployment! 🎉**

