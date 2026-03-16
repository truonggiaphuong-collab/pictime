# 🚀 Deploy Full MVP Now - Step by Step

Follow these steps to get your full working MVP deployed in 10 minutes!

## Prerequisites

- GitHub account (free)
- Email address for Supabase and Vercel

## Step 1: Push Code to GitHub (2 minutes)

### If you don't have Git initialized:

```bash
# Open PowerShell/Command Prompt in your project folder
cd c:\Users\truong.giaphuong\Desktop\pictime

# Initialize Git
git init
git add .
git commit -m "Initial commit - PicTime MVP"

# Create repository on GitHub first, then:
git remote add origin https://github.com/YOUR_USERNAME/pictime.git
git branch -M main
git push -u origin main
```

### If you already have a GitHub repo:

```bash
cd c:\Users\truong.giaphuong\Desktop\pictime
git add .
git commit -m "Ready for deployment"
git push
```

## Step 2: Create Supabase Database (3 minutes)

1. **Go to**: https://supabase.com/dashboard
2. **Click "New Project"**
3. **Fill in**:
   - Name: `pictime`
   - Database Password: **Save this password!**
   - Region: Choose closest to you
4. **Click "Create new project"**
5. **Wait 2 minutes** for setup
6. **Go to**: Settings → Database
7. **Copy "Connection string"** (URI format)
   - It looks like: `postgresql://postgres:[YOUR-PASSWORD]@db.xxxxx.supabase.co:5432/postgres`
   - **Replace [YOUR-PASSWORD] with your actual password**

## Step 3: Deploy to Vercel (5 minutes)

1. **Go to**: https://vercel.com/new
2. **Sign in with GitHub**
3. **Click "Import Project"**
4. **Select your `pictime` repository**
5. **Configure Project**:
   - Framework Preset: **Next.js** (auto-detected)
   - Root Directory: `./` (default)
   - Build Command: `npm run build` (default)
   - Output Directory: `.next` (default)

6. **Add Environment Variables** (click "Environment Variables"):
   
   ```
   DATABASE_URL = postgresql://postgres:[YOUR-PASSWORD]@db.xxxxx.supabase.co:5432/postgres
   ```
   (Replace [YOUR-PASSWORD] and xxxxx with your actual values)
   
   ```
   JWT_SECRET = your-super-secret-jwt-key-min-32-characters-long-change-this
   ```
   (Generate one: https://generate-secret.vercel.app/32)
   
   ```
   NEXT_PUBLIC_APP_URL = https://your-project-name.vercel.app
   ```
   (Vercel will show you the URL after first deploy)
   
   ```
   AWS_ACCESS_KEY_ID = 
   ```
   (Leave empty for now - using local storage)
   
   ```
   AWS_SECRET_ACCESS_KEY = 
   ```
   (Leave empty)
   
   ```
   AWS_REGION = us-east-1
   ```
   
   ```
   AWS_S3_BUCKET = 
   ```
   (Leave empty)

7. **Click "Deploy"**
8. **Wait 2-3 minutes** for build

## Step 4: Run Database Migrations

After deployment completes:

### Option A: Using Vercel CLI (Recommended)

1. **Install Vercel CLI** (if you can install Node.js later):
   ```bash
   npm i -g vercel
   ```

2. **Login**:
   ```bash
   vercel login
   ```

3. **Link project**:
   ```bash
   cd c:\Users\truong.giaphuong\Desktop\pictime
   vercel link
   ```

4. **Pull environment variables**:
   ```bash
   vercel env pull .env.local
   ```

5. **Run migrations**:
   ```bash
   npx prisma migrate deploy
   npx prisma db seed
   ```

### Option B: Using Supabase SQL Editor (Easier!)

1. **Go to Supabase Dashboard** → SQL Editor
2. **Run this SQL** (copy from `prisma/migrations` folder or use Prisma Studio)

Actually, easier: **Use Vercel's built-in database**:

1. In Vercel dashboard, go to **Storage** tab
2. Click **"Create Database"**
3. Select **Postgres**
4. Vercel will automatically:
   - Create database
   - Add DATABASE_URL to environment variables
   - You can run migrations via Vercel CLI or API

### Option C: Create Seed API Route (Easiest!)

I'll create an API route you can call to seed the database.

## Step 5: Seed Database via API

After deployment, call this URL (I'll create it):

```
POST https://your-project.vercel.app/api/admin/seed
```

Or visit in browser:
```
https://your-project.vercel.app/api/admin/seed
```

## Step 6: Access Your Live MVP!

Your app will be live at:
- **Main URL**: `https://your-project.vercel.app`
- **Dashboard**: `https://your-project.vercel.app/dashboard`
- **Login**: `admin@test.com` / `123456` (after seeding)

## Quick Checklist

- [ ] Code pushed to GitHub
- [ ] Supabase project created
- [ ] Database connection string copied
- [ ] Vercel project created
- [ ] Environment variables added
- [ ] Deployment completed
- [ ] Database migrated
- [ ] Database seeded
- [ ] Test login works
- [ ] Test gallery works

## Troubleshooting

**Build fails?**
- Check Vercel build logs
- Ensure all environment variables are set
- Check that DATABASE_URL is correct

**Database connection fails?**
- Verify Supabase connection string
- Check Supabase project is active
- Ensure password is correct in connection string

**Can't access dashboard?**
- Run database migrations first
- Seed the database
- Check Vercel function logs

## Need Help?

If you get stuck:
1. Check Vercel deployment logs
2. Check Supabase logs
3. Verify environment variables are set correctly

Your MVP will be live and fully functional! 🎉
