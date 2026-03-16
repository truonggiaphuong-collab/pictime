# 🔗 Connect to GitHub - Step by Step

Your Git repository is initialized and ready! Follow these steps to connect to GitHub:

## ✅ What's Already Done

- ✅ Git repository initialized
- ✅ Git user configured
- ✅ All files committed

## 📤 Connect to GitHub

### Option 1: Using GitHub Website (Easiest)

1. **Go to**: https://github.com/new
2. **Repository name**: `pictime`
3. **Visibility**: Public (or Private)
4. **DO NOT** initialize with README, .gitignore, or license
5. **Click "Create repository"**

6. **Copy the commands** GitHub shows you (they'll look like this):

```bash
git remote add origin https://github.com/YOUR_USERNAME/pictime.git
git branch -M main
git push -u origin main
```

7. **Run those commands** in your terminal:

```powershell
cd c:\Users\truong.giaphuong\Desktop\pictime
git remote add origin https://github.com/YOUR_USERNAME/pictime.git
git branch -M main
git push -u origin main
```

**Note**: Replace `YOUR_USERNAME` with your actual GitHub username!

### Option 2: If You Already Have a Repository

If you already created a repository on GitHub:

```powershell
cd c:\Users\truong.giaphuong\Desktop\pictime
git remote add origin https://github.com/YOUR_USERNAME/pictime.git
git branch -M main
git push -u origin main
```

## 🔐 Authentication

When you run `git push`, you may be prompted to authenticate:

**Option A: Personal Access Token (Recommended)**
1. Go to: https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Select scopes: `repo` (full control)
4. Copy the token
5. When prompted for password, paste the token

**Option B: GitHub Desktop**
1. Install: https://desktop.github.com/
2. Sign in with GitHub
3. Use GitHub Desktop to push

## ✅ Verify Connection

After pushing, verify:

```powershell
git remote -v
```

You should see:
```
origin  https://github.com/YOUR_USERNAME/pictime.git (fetch)
origin  https://github.com/YOUR_USERNAME/pictime.git (push)
```

## 🚀 Next Steps After GitHub Connection

Once your code is on GitHub:

1. **Deploy to Vercel**: https://vercel.com/new
2. **Import your GitHub repository**
3. **Follow**: QUICK_DEPLOY.md for deployment

Your repository URL will be:
```
https://github.com/YOUR_USERNAME/pictime
```

## Need Help?

If you encounter issues:
- **Authentication errors**: Use Personal Access Token
- **Permission denied**: Check repository permissions
- **Repository not found**: Verify the repository name and your username
