# PicTime Production Deployment - Automated Steps
# ===============================================

Write-Host "
=== PicTime Production Deployment ===
" -ForegroundColor Cyan

# Step 1: Check Git Status
Write-Host "Step 1: Checking Git status..." -ForegroundColor Yellow
git status --short | Out-Null
if ( -eq 0) {
     = git status --porcelain
    if () {
        Write-Host "Uncommitted changes detected. Committing..." -ForegroundColor Yellow
        git add .
        git commit --trailer "Made-with: Cursor" -m "Prepare for production deployment - 2026-03-16 13:47:10"
    } else {
        Write-Host "No uncommitted changes." -ForegroundColor Green
    }
}

# Step 2: Check Remote
Write-Host "
Step 2: Checking Git remote..." -ForegroundColor Yellow
 = git remote get-url origin 2>&1
if ( -eq 0) {
    Write-Host "Remote configured: " -ForegroundColor Green
} else {
    Write-Host "No remote configured. Please add remote first." -ForegroundColor Red
    exit 1
}

# Step 3: Try to push
Write-Host "
Step 3: Attempting to push to GitHub..." -ForegroundColor Yellow
git push -u origin main 2>&1 | Out-Host
if ( -eq 0) {
    Write-Host "Code pushed successfully!" -ForegroundColor Green
} else {
    Write-Host "Push failed. Repository may not exist on GitHub yet." -ForegroundColor Red
    Write-Host "
Please create the repository first:" -ForegroundColor Yellow
    Write-Host "1. Go to: https://github.com/new" -ForegroundColor White
    Write-Host "2. Repository name: pictime" -ForegroundColor White
    Write-Host "3. Owner: truonggiaphuong-collab" -ForegroundColor White
    Write-Host "4. DO NOT initialize with README" -ForegroundColor White
    Write-Host "5. Click 'Create repository'" -ForegroundColor White
    Write-Host "
Then run this script again or manually run: git push -u origin main" -ForegroundColor Yellow
}

Write-Host "
=== Next Steps ===" -ForegroundColor Cyan
Write-Host "1. Create Supabase database at https://supabase.com" -ForegroundColor White
Write-Host "2. Deploy to Vercel at https://vercel.com" -ForegroundColor White
Write-Host "3. Configure environment variables in Vercel" -ForegroundColor White
Write-Host "4. Run migrations and seed database" -ForegroundColor White
Write-Host "
See PRODUCTION_DEPLOY.md for detailed instructions." -ForegroundColor Yellow
Write-Host "
" -ForegroundColor White

