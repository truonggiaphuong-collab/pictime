import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'

export async function GET(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  try {
    const filePath = path.join(process.cwd(), 'uploads', ...params.path)
    
    // Security check - ensure path is within uploads directory
    const resolvedPath = path.resolve(filePath)
    const uploadsDir = path.resolve(path.join(process.cwd(), 'uploads'))
    
    if (!resolvedPath.startsWith(uploadsDir)) {
      return NextResponse.json(
        { error: 'Invalid path' },
        { status: 403 }
      )
    }

    const fileBuffer = await fs.readFile(filePath)
    
    // Determine content type
    const ext = path.extname(filePath).toLowerCase()
    const contentType = ext === '.jpg' || ext === '.jpeg' 
      ? 'image/jpeg' 
      : ext === '.png' 
      ? 'image/png' 
      : 'application/octet-stream'

    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'File not found' },
      { status: 404 }
    )
  }
}
