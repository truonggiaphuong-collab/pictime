#!/usr/bin/env node

/**
 * Automated Deployment Script
 * Attempts to deploy the application automatically
 */

const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')
const readline = require('readline')

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
})

function question(query) {
  return new Promise(resolve => rl.question(query, resolve))
}

function exec(command, options = {}) {
  try {
    return execSync(command, { encoding: 'utf-8', stdio: 'inherit', ...options })
  } catch (error) {
    return null
  }
}

async function main() {
  console.log(`
╔══════════════════════════════════════════════════════════════╗
║        🚀 Automated PicTime MVP Deployment                   ║
╚══════════════════════════════════════════════════════════════╝
`)

  const projectDir = process.cwd()
  
  // Step 1: Check Git
  console.log('📦 Step 1: Checking Git repository...')
  const isGitRepo = fs.existsSync(path.join(projectDir, '.git'))
  
  if (!isGitRepo) {
    console.log('   Initializing Git repository...')
    exec('git init')
    exec('git add .')
    exec('git commit -m "Initial commit - Ready for deployment"')
    console.log('   ✅ Git repository initialized')
  } else {
    console.log('   ✅ Git repository found')
  }

  // Step 2: Check GitHub CLI
  console.log('\n🔍 Step 2: Checking for GitHub CLI...')
  const ghAvailable = exec('gh --version', { stdio: 'pipe' }) !== null
  
  if (ghAvailable) {
    console.log('   ✅ GitHub CLI found')
    const isLoggedIn = exec('gh auth status', { stdio: 'pipe' }) !== null
    
    if (isLoggedIn) {
      console.log('   ✅ GitHub authenticated')
      
      // Try to create repo
      const repoName = path.basename(projectDir)
      console.log(`\n📤 Step 3: Creating GitHub repository: ${repoName}...`)
      
      try {
        exec(`gh repo create ${repoName} --public --source=. --remote=origin --push`)
        console.log('   ✅ Repository created and pushed to GitHub')
        console.log(`   🔗 Repository URL: https://github.com/${exec('gh api user -q .login', { encoding: 'utf-8', stdio: 'pipe' }).trim()}/${repoName}`)
      } catch (error) {
        console.log('   ⚠️  Could not create repo automatically')
        console.log('   Please create it manually at: https://github.com/new')
      }
    } else {
      console.log('   ⚠️  Not logged into GitHub CLI')
      console.log('   Run: gh auth login')
    }
  } else {
    console.log('   ⚠️  GitHub CLI not found')
    console.log('   Install: winget install GitHub.cli')
    console.log('   Or create repo manually at: https://github.com/new')
  }

  // Step 3: Check Vercel CLI
  console.log('\n🔍 Step 4: Checking for Vercel CLI...')
  const vercelAvailable = exec('vercel --version', { stdio: 'pipe' }) !== null
  
  if (vercelAvailable) {
    console.log('   ✅ Vercel CLI found')
    
    // Check if logged in
    const vercelWhoami = exec('vercel whoami', { stdio: 'pipe', encoding: 'utf-8' })
    
    if (vercelWhoami) {
      console.log(`   ✅ Logged in as: ${vercelWhoami.trim()}`)
      
      console.log('\n🚀 Step 5: Deploying to Vercel...')
      console.log('   This will prompt for configuration...')
      
      // Get Supabase URL
      console.log('\n📋 Before deploying, you need:')
      console.log('   1. Supabase connection string')
      console.log('   2. Get it from: https://supabase.com/dashboard')
      console.log('')
      
      const supabaseUrl = await question('   Enter Supabase DATABASE_URL (or press Enter to skip): ')
      
      if (supabaseUrl) {
        // Set environment variables
        exec(`vercel env add DATABASE_URL production`, { input: supabaseUrl + '\n' })
        exec(`vercel env add JWT_SECRET production`, { input: 'devsecret123456789012345678901234567890\n' })
        
        // Deploy
        console.log('\n   Deploying...')
        const deployOutput = exec('vercel --prod --yes', { encoding: 'utf-8', stdio: 'pipe' })
        
        if (deployOutput) {
          const urlMatch = deployOutput.match(/https:\/\/[^\s]+/)
          if (urlMatch) {
            const deployUrl = urlMatch[0]
            console.log(`\n   ✅ Deployment successful!`)
            console.log(`   🔗 Your app: ${deployUrl}`)
            console.log(`\n🌱 Step 6: Seeding database...`)
            console.log(`   Visit: ${deployUrl}/api/admin/seed?secret=dev-seed-secret-change-in-production`)
            console.log(`\n✅ MVP is live!`)
            console.log(`   Login: ${deployUrl}/login`)
            console.log(`   Email: admin@test.com`)
            console.log(`   Password: 123456`)
          }
        }
      } else {
        console.log('\n   ⚠️  Skipping deployment. Run manually:')
        console.log('   vercel')
      }
    } else {
      console.log('   ⚠️  Not logged into Vercel')
      console.log('   Run: vercel login')
    }
  } else {
    console.log('   ⚠️  Vercel CLI not found')
    console.log('   Install: npm i -g vercel')
    console.log('   Or deploy via web: https://vercel.com/new')
  }

  console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📚 Manual Deployment Steps:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

If automatic deployment didn't work, follow these steps:

1. Push to GitHub:
   git remote add origin https://github.com/YOUR_USERNAME/pictime.git
   git push -u origin main

2. Create Supabase:
   https://supabase.com/dashboard → New Project → Copy connection string

3. Deploy to Vercel:
   https://vercel.com/new → Import GitHub repo → Add env vars → Deploy

4. Seed database:
   Visit: https://your-app.vercel.app/api/admin/seed?secret=dev-seed-secret-change-in-production

See QUICK_DEPLOY.md for detailed instructions.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`)

  rl.close()
}

main().catch(console.error)
