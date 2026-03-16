#!/usr/bin/env node

/**
 * GitHub Connection Helper
 * Helps connect your project to GitHub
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
    return execSync(command, { encoding: 'utf-8', stdio: options.silent ? 'pipe' : 'inherit', ...options })
  } catch (error) {
    return null
  }
}

async function main() {
  console.log(`
╔══════════════════════════════════════════════════════════════╗
║           🔗 Connect to GitHub                               ║
╚══════════════════════════════════════════════════════════════╝
`)

  const projectDir = process.cwd()
  
  // Step 1: Initialize Git if needed
  console.log('📦 Step 1: Checking Git repository...')
  const isGitRepo = fs.existsSync(path.join(projectDir, '.git'))
  
  if (!isGitRepo) {
    console.log('   Initializing Git repository...')
    exec('git init')
    exec('git add .')
    exec('git commit -m "Initial commit - PicTime MVP"')
    console.log('   ✅ Git repository initialized')
  } else {
    console.log('   ✅ Git repository found')
  }

  // Step 2: Check GitHub CLI
  console.log('\n🔍 Step 2: Checking for GitHub CLI...')
  const ghAvailable = exec('gh --version', { silent: true }) !== null
  
  if (ghAvailable) {
    console.log('   ✅ GitHub CLI found')
    
    // Check if logged in
    const authStatus = exec('gh auth status', { silent: true })
    
    if (authStatus !== null) {
      console.log('   ✅ Already authenticated with GitHub')
      const username = exec('gh api user -q .login', { encoding: 'utf-8', silent: true })
      if (username) {
        console.log(`   👤 Logged in as: ${username.trim()}`)
      }
      
      // Check if repo exists
      const repoName = path.basename(projectDir)
      console.log(`\n📤 Step 3: Creating GitHub repository: ${repoName}...`)
      
      const createRepo = await question(`   Create repository "${repoName}" on GitHub? (y/n): `)
      
      if (createRepo.toLowerCase() === 'y') {
        try {
          exec(`gh repo create ${repoName} --public --source=. --remote=origin --push`)
          console.log('\n   ✅ Repository created and pushed to GitHub!')
          const repoUrl = exec(`gh repo view ${repoName} --web`, { silent: true })
          console.log(`   🔗 Repository URL: https://github.com/${username.trim()}/${repoName}`)
          console.log('\n✅ Successfully connected to GitHub!')
          console.log('\n🚀 Next steps:')
          console.log('   1. Deploy to Vercel: https://vercel.com/new')
          console.log('   2. Import your GitHub repository')
          console.log('   3. Follow QUICK_DEPLOY.md for deployment')
        } catch (error) {
          console.log('   ⚠️  Could not create repo automatically')
          console.log('   Please create it manually at: https://github.com/new')
        }
      }
    } else {
      console.log('   ⚠️  Not logged into GitHub CLI')
      console.log('\n🔐 Step 3: Authenticating with GitHub...')
      console.log('   This will open your browser for authentication...')
      
      const login = await question('   Login to GitHub now? (y/n): ')
      
      if (login.toLowerCase() === 'y') {
        exec('gh auth login')
        
        // After login, create repo
        const repoName = path.basename(projectDir)
        const createRepo = await question(`\n   Create repository "${repoName}" on GitHub? (y/n): `)
        
        if (createRepo.toLowerCase() === 'y') {
          exec(`gh repo create ${repoName} --public --source=. --remote=origin --push`)
          console.log('\n   ✅ Repository created and pushed!')
        }
      }
    }
  } else {
    console.log('   ⚠️  GitHub CLI not found')
    console.log('\n📥 Option 1: Install GitHub CLI')
    console.log('   Run: winget install GitHub.cli')
    console.log('   Then run this script again')
    
    console.log('\n📥 Option 2: Manual GitHub Setup')
    console.log('   1. Go to: https://github.com/new')
    console.log('   2. Create repository named: pictime')
    console.log('   3. Copy the commands GitHub shows you')
    console.log('   4. Run them in your terminal:')
    console.log('')
    console.log('      git remote add origin https://github.com/YOUR_USERNAME/pictime.git')
    console.log('      git branch -M main')
    console.log('      git push -u origin main')
    
    const repoUrl = await question('\n   Enter your GitHub repository URL (or press Enter to skip): ')
    
    if (repoUrl) {
      exec(`git remote add origin ${repoUrl}`)
      exec('git branch -M main')
      console.log('\n   ✅ Remote added!')
      console.log('   Now push your code:')
      console.log('   git push -u origin main')
    }
  }

  console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ GitHub Connection Complete!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Next: Deploy to Vercel
   1. Go to: https://vercel.com/new
   2. Import your GitHub repository
   3. Follow QUICK_DEPLOY.md for deployment steps

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`)

  rl.close()
}

main().catch(console.error)
