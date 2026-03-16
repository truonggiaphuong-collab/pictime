import { NextRequest, NextResponse } from 'next/server'
import { execSync } from 'child_process'

/**
 * API Route to run Prisma migrations
 * 
 * SECURITY: In production, protect this endpoint with authentication!
 * This is a temporary solution for initial deployment.
 * 
 * Usage: POST /api/admin/migrate
 */
export async function POST(request: NextRequest) {
  // TODO: Add authentication check
  // const authHeader = request.headers.get('authorization')
  // if (authHeader !== Bearer ) {
  //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  // }

  try {
    console.log('Running Prisma migrations...')
    
    // Run migrations
    execSync('npx prisma migrate deploy', {
      stdio: 'inherit',
      cwd: process.cwd(),
    })

    return NextResponse.json({ 
      success: true,
      message: 'Migrations completed successfully' 
    })
  } catch (error: any) {
    console.error('Migration error:', error)
    return NextResponse.json({ 
      success: false,
      error: error.message 
    }, { status: 500 })
  }
}

