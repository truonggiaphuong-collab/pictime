#!/usr/bin/env node

/**
 * Interactive deployment guide
 * Helps you deploy to Vercel step by step
 */

console.log(`
╔══════════════════════════════════════════════════════════════╗
║           🚀 PicTime MVP Deployment Guide                     ║
╚══════════════════════════════════════════════════════════════╝

Follow these steps to deploy your full working MVP:

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📦 STEP 1: Push Code to GitHub
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. Go to: https://github.com/new
2. Create repository named: pictime
3. Run these commands:

   cd c:\\Users\\truong.giaphuong\\Desktop\\pictime
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/pictime.git
   git push -u origin main

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🗄️  STEP 2: Create Supabase Database (FREE)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. Go to: https://supabase.com/dashboard/sign-up
2. Sign up (free account)
3. Click "New Project"
4. Fill in:
   - Name: pictime
   - Database Password: [CREATE A STRONG PASSWORD - SAVE IT!]
   - Region: [Choose closest]
5. Click "Create new project"
6. Wait 2 minutes for setup
7. Go to: Settings → Database
8. Find "Connection string" → "URI"
9. Copy the connection string
   Format: postgresql://postgres:[PASSWORD]@db.xxxxx.supabase.co:5432/postgres
   
   ⚠️  IMPORTANT: Replace [PASSWORD] with your actual password!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🚀 STEP 3: Deploy to Vercel (FREE)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. Go to: https://vercel.com/new
2. Sign in with GitHub
3. Click "Import Project"
4. Select your "pictime" repository
5. Configure:
   - Framework: Next.js (auto-detected)
   - Root Directory: ./ (default)
   
6. Click "Environment Variables" and add:

   DATABASE_URL = [Paste your Supabase connection string here]
   
   JWT_SECRET = devsecret123456789012345678901234567890
   
   NEXT_PUBLIC_APP_URL = https://your-project-name.vercel.app
   (Vercel will show you the URL after first deploy - update this after)
   
   AWS_ACCESS_KEY_ID = [Leave empty]
   AWS_SECRET_ACCESS_KEY = [Leave empty]
   AWS_REGION = us-east-1
   AWS_S3_BUCKET = [Leave empty]

7. Click "Deploy"
8. Wait 2-3 minutes for build

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🌱 STEP 4: Seed Database
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

After deployment completes:

1. Copy your Vercel URL (e.g., https://pictime-xxxxx.vercel.app)
2. Visit this URL in your browser:

   https://your-project.vercel.app/api/admin/seed?secret=dev-seed-secret-change-in-production

3. You should see a success message with login credentials

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ STEP 5: Test Your MVP!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Your app is now live! Test it:

📱 Main URL: https://your-project.vercel.app
🔐 Login: https://your-project.vercel.app/login
   Email: admin@test.com
   Password: 123456

📸 Gallery 1: https://your-project.vercel.app/gallery/wedding-sarah-john-2024
📸 Gallery 2: https://your-project.vercel.app/gallery/portrait-spring-2024

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

💡 Tips:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

• All services are FREE (Supabase + Vercel free tiers)
• Your app auto-deploys when you push to GitHub
• Check Vercel logs if something doesn't work
• Update NEXT_PUBLIC_APP_URL after first deploy

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Need help? Check:
• DEPLOY_NOW.md - Detailed deployment guide
• QUICK_DEPLOY.md - Quick reference
• Vercel logs - For build errors
• Supabase logs - For database errors

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

`)
