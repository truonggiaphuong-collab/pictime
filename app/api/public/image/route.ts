import { NextRequest, NextResponse } from 'next/server'
import { generateSignedUrl } from '@/lib/storage'
import fs from 'fs/promises'
import path from 'path'

export async function GET(request: NextRequest) {
  try {
    const key = request.nextUrl.searchParams.get('key')
    
    if (!key) {
      return NextResponse.json(
        { error: 'Missing key parameter' },
        { status: 400 }
      )
    }

    // Check if S3 is configured
    const USE_S3 = process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY && process.env.AWS_S3_BUCKET

    if (USE_S3) {
      // Use S3 signed URL
      const signedUrl = await generateSignedUrl(key, 3600)
      return NextResponse.redirect(signedUrl)
    }

    // Local file storage
    const UPLOAD_DIR = path.join(process.cwd(), 'uploads')
    
    // Determine subdirectory based on key
    let filePath: string
    if (key.includes('thumb')) {
      filePath = path.join(UPLOAD_DIR, 'thumbnails', key)
    } else if (key.includes('preview')) {
      filePath = path.join(UPLOAD_DIR, 'previews', key)
    } else {
      filePath = path.join(UPLOAD_DIR, 'photos', key)
    }

    try {
      const fileBuffer = await fs.readFile(filePath)
      return new NextResponse(fileBuffer, {
        headers: {
          'Content-Type': 'image/jpeg',
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      })
    } catch (error) {
      // File not found, return placeholder or 404
      return NextResponse.json(
        { error: 'Image not found' },
        { status: 404 }
      )
    }
  } catch (error) {
    console.error('Get image error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
