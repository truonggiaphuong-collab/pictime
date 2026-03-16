# ⚡ Quick Deploy - Get MVP Live in 10 Minutes

## 🎯 Fastest Path to Live MVP

### Step 1: Push to GitHub (2 min)

```bash
cd c:\Users\truong.giaphuong\Desktop\pictime
git init
git add .
git commit -m "Ready for deployment"
```

**Then:**
1. Go to https://github.com/new
2. Create repository named `pictime`
3. Copy the commands GitHub shows you
4. Run them in your terminal

### Step 2: Create Supabase (3 min)

1. **Go to**: https://supabase.com/dashboard/sign-up
2. **Sign up** (free)
3. **New Project** → Name: `pictime`
4. **Set password** (save it!)
5. **Wait 2 minutes**
6. **Settings → Database → Connection String**
7. **Copy URI** (looks like: `postgresql://postgres:xxxxx@db.xxxxx.supabase.co:5432/postgres`)

### Step 3: Deploy to Vercel (5 min)

1. **Go to**: https://vercel.com/new
2. **Import** your GitHub repo
3. **Add Environment Variables**:

```
DATABASE_URL = [paste your Supabase URI here]
JWT_SECRET = devsecret123456789012345678901234567890
NEXT_PUBLIC_APP_URL = https://your-project.vercel.app
```

4. **Deploy** → Wait 2 minutes

### Step 4: Seed Database

After deployment, visit:
```
https://your-project.vercel.app/api/admin/seed?secret=dev-seed-secret-change-in-production
```

Or use POST:
```bash
curl -X POST https://your-project.vercel.app/api/admin/seed \
  -H "Content-Type: application/json" \
  -d '{"secret":"dev-seed-secret-change-in-production"}'
```

### Step 5: Test!

- **Login**: https://your-project.vercel.app/login
  - Email: `admin@test.com`
  - Password: `123456`

- **Gallery**: https://your-project.vercel.app/gallery/wedding-sarah-john-2024

## ✅ Done!

Your full MVP is now live and working!

## 🔧 If You Need Help

**Database issues?**
- Check Supabase connection string
- Verify project is active

**Build fails?**
- Check Vercel logs
- Verify environment variables

**Seed doesn't work?**
- Check API route logs in Vercel
- Verify DATABASE_URL is correct
