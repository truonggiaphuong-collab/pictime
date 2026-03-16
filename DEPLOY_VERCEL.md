# Deploy to Vercel (No Node.js Installation Needed)

Deploy your MVP to Vercel for free - no local Node.js installation required!

## Step 1: Prepare Your Code

Make sure your code is in a Git repository (GitHub, GitLab, or Bitbucket).

## Step 2: Create Supabase Database (Free)

1. **Go to**: https://supabase.com
2. **Sign up** (free account)
3. **Create new project**
4. **Wait for project to initialize** (~2 minutes)
5. **Go to Settings → Database**
6. **Copy the connection string** (URI format)
   - Format: `postgresql://postgres:[PASSWORD]@db.[PROJECT].supabase.co:5432/postgres`

## Step 3: Deploy to Vercel

1. **Go to**: https://vercel.com
2. **Sign up** with GitHub/GitLab/Bitbucket
3. **Click "Add New Project"**
4. **Import your repository**
5. **Configure project**:
   - Framework Preset: **Next.js**
   - Root Directory: `./` (default)
   - Build Command: `npm run build` (default)
   - Output Directory: `.next` (default)

6. **Add Environment Variables**:
   ```
   DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT].supabase.co:5432/postgres
   JWT_SECRET=your-random-secret-key-min-32-chars
   NEXT_PUBLIC_APP_URL=https://your-project.vercel.app
   AWS_ACCESS_KEY_ID=
   AWS_SECRET_ACCESS_KEY=
   AWS_REGION=us-east-1
   AWS_S3_BUCKET=
   AWS_S3_ENDPOINT=
   ```

7. **Click "Deploy"**

## Step 4: Run Database Migrations

After deployment:

1. **Go to Vercel project dashboard**
2. **Click "Deployments"**
3. **Click on the latest deployment**
4. **Open "Functions" tab**
5. **Or use Vercel CLI** (if you install it later):
   ```bash
   vercel env pull .env.local
   npx prisma migrate deploy
   npx prisma db seed
   ```

**Alternative: Use Vercel Postgres** (Easier!)

1. **In Vercel dashboard**, go to **Storage**
2. **Create Postgres database**
3. **Copy connection string** automatically
4. **Use that as DATABASE_URL**

## Step 5: Access Your Live App

After deployment completes:

- **Your app URL**: `https://your-project.vercel.app`
- **Dashboard**: `https://your-project.vercel.app/dashboard`
- **Demo Gallery**: `https://your-project.vercel.app/gallery/wedding-sarah-john-2024`

## Step 6: Seed Database (Optional)

You can seed the database using Vercel's CLI or create an API route:

**Create API route**: `app/api/admin/seed/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import bcrypt from 'bcryptjs'

export async function POST(request: NextRequest) {
  // Add admin check here
  const hashedPassword = await bcrypt.hash('123456', 10)
  
  // Seed logic here...
  
  return NextResponse.json({ message: 'Seeded successfully' })
}
```

Then call: `POST https://your-project.vercel.app/api/admin/seed`

## Benefits

✅ **No local Node.js needed**
✅ **Free hosting** (Vercel free tier)
✅ **Free database** (Supabase free tier)
✅ **Automatic deployments** from Git
✅ **HTTPS included**
✅ **Global CDN**
✅ **Production-ready**

## Troubleshooting

**Database connection issues?**
- Check Supabase connection string
- Ensure IP allowlist includes Vercel IPs (or allow all)

**Build errors?**
- Check Vercel build logs
- Ensure all environment variables are set

**Migration issues?**
- Use `prisma migrate deploy` instead of `prisma migrate dev`
- Run migrations via Vercel CLI or API route

## Quick Deploy Script

Once you have Vercel CLI (optional):

```bash
vercel login
vercel link
vercel env add DATABASE_URL
vercel env add JWT_SECRET
vercel deploy
```

Your app will be live in minutes! 🚀
