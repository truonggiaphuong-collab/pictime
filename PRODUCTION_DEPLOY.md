# PicTime Production Deployment Guide
# ====================================

## Step 1: Create GitHub Repository
The repository URL is already configured: https://github.com/truonggiaphuong-collab/pictime.git

**Action Required:**
1. Go to https://github.com/new
2. Repository name: pictime
3. Owner: 	ruonggiaphuong-collab
4. Make it Private or Public (your choice)
5. DO NOT initialize with README, .gitignore, or license
6. Click "Create repository"

**Then push your code:**
`powershell
cd c:\Users\truong.giaphuong\Desktop\pictime
git push -u origin main
`

## Step 2: Create Supabase Database

1. Go to https://supabase.com
2. Sign up/Login
3. Click "New Project"
4. Fill in:
   - Name: pictime
   - Database Password: (save this securely!)
   - Region: Choose closest to you
5. Wait for project creation (~2 minutes)
6. Go to Settings > Database
7. Copy the connection string (URI format)
   - Format: postgresql://postgres:[PASSWORD]@db.[PROJECT].supabase.co:5432/postgres
8. Save this connection string - you'll need it for Vercel

## Step 3: Deploy to Vercel

1. Go to https://vercel.com
2. Sign up with GitHub
3. Click "Add New Project"
4. Import repository: 	ruonggiaphuong-collab/pictime
5. Configure:
   - Framework Preset: Next.js (auto-detected)
   - Root Directory: ./
   - Build Command: 
pm run build
   - Output Directory: .next
6. Add Environment Variables:
   - DATABASE_URL: (from Supabase step)
   - JWT_SECRET: (generate random 32+ char string)
   - NEXT_PUBLIC_APP_URL: (will be https://your-project.vercel.app)
   - AWS_ACCESS_KEY_ID: (leave empty for now)
   - AWS_SECRET_ACCESS_KEY: (leave empty for now)
   - AWS_REGION: us-east-1
   - AWS_S3_BUCKET: (leave empty for now)
7. Click "Deploy"

## Step 4: Run Database Migrations

After Vercel deployment completes:

**Option A: Using Vercel CLI (if Node.js installed)**
`ash
npm install -g vercel
vercel login
vercel link
vercel env pull .env.local
npx prisma migrate deploy
npx prisma db seed
`

**Option B: Using Supabase SQL Editor**
1. Go to Supabase Dashboard > SQL Editor
2. Run Prisma migrations manually (see prisma/migrations folder)

**Option C: Create API Route for Seeding**
Create app/api/admin/seed/route.ts and call it once

## Step 5: Get Your Live URL

After deployment, Vercel will provide:
- Production URL: https://pictime-[random].vercel.app
- Or custom domain if configured

## Step 6: Seed Database

Use the seed script or API route to populate initial data.

## Final Checklist

- [ ] Code pushed to GitHub
- [ ] Supabase database created
- [ ] Vercel deployment successful
- [ ] Database migrations applied
- [ ] Environment variables configured
- [ ] Database seeded
- [ ] Test the live URL

