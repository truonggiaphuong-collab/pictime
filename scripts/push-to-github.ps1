# PowerShell script to push to GitHub
# Run this after creating the repository on GitHub

Write-Host "🚀 Pushing code to GitHub..." -ForegroundColor Cyan
Write-Host ""

$repoUrl = "https://github.com/truonggiaphuong-collab/pictime.git"

# Check if remote exists
$remoteExists = git remote get-url origin 2>$null

if ($LASTEXITCODE -ne 0) {
    Write-Host "Adding remote..." -ForegroundColor Yellow
    git remote add origin $repoUrl
}

Write-Host "Current branch: " -NoNewline
git branch --show-current
Write-Host ""

Write-Host "Pushing to GitHub..." -ForegroundColor Cyan
Write-Host "You may be prompted for credentials:" -ForegroundColor Yellow
Write-Host "  Username: truonggiaphuong-collab" -ForegroundColor Yellow
Write-Host "  Password: Use Personal Access Token (not your password)" -ForegroundColor Yellow
Write-Host "  Get token: https://github.com/settings/tokens" -ForegroundColor Yellow
Write-Host ""

git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✅ Successfully pushed to GitHub!" -ForegroundColor Green
    Write-Host "🔗 Repository: https://github.com/truonggiaphuong-collab/pictime" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Yellow
    Write-Host "1. Deploy to Vercel: https://vercel.com/new" -ForegroundColor White
    Write-Host "2. Import your GitHub repository" -ForegroundColor White
    Write-Host "3. Follow QUICK_DEPLOY.md for deployment" -ForegroundColor White
} else {
    Write-Host ""
    Write-Host "❌ Push failed. Make sure:" -ForegroundColor Red
    Write-Host "1. Repository exists at: https://github.com/truonggiaphuong-collab/pictime" -ForegroundColor Yellow
    Write-Host "2. You're authenticated (use Personal Access Token)" -ForegroundColor Yellow
    Write-Host "3. You have write access to the repository" -ForegroundColor Yellow
}
