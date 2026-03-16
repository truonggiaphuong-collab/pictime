import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { generateSignedUrl } from '@/lib/storage'

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const password = request.nextUrl.searchParams.get('password')
    
    const gallery = await prisma.gallery.findUnique({
      where: { slug: params.slug },
      include: {
        photos: {
          orderBy: {
            order: 'asc',
          },
        },
      },
    })

    if (!gallery) {
      return NextResponse.json(
        { error: 'Gallery not found' },
        { status: 404 }
      )
    }

    // Check expiration
    if (gallery.expirationDate && new Date(gallery.expirationDate) < new Date()) {
      return NextResponse.json(
        { error: 'Gallery has expired' },
        { status: 410 }
      )
    }

    // Check password
    if (gallery.password && gallery.password !== password) {
      return NextResponse.json(
        { error: 'Invalid password' },
        { status: 401 }
      )
    }

    // Generate URLs for photos (signed URLs for S3, local paths for file storage)
    const USE_S3 = process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY && process.env.AWS_S3_BUCKET
    
    const photosWithUrls = await Promise.all(
      gallery.photos.map(async (photo) => {
        if (USE_S3) {
          const [thumbnailUrl, previewUrl, fileUrl] = await Promise.all([
            generateSignedUrl(photo.thumbnailUrl, 3600),
            generateSignedUrl(photo.previewUrl, 3600),
            generateSignedUrl(photo.fileUrl, 3600),
          ])
          return {
            ...photo,
            thumbnailUrl,
            previewUrl,
            fileUrl,
          }
        } else {
          // Local file storage - use direct paths
          return {
            ...photo,
            thumbnailUrl: `/api/public/image?key=${photo.thumbnailUrl}`,
            previewUrl: `/api/public/image?key=${photo.previewUrl}`,
            fileUrl: `/api/public/image?key=${photo.fileUrl}`,
          }
        }
      })
    )

    return NextResponse.json({
      gallery: {
        ...gallery,
        password: undefined, // Don't send password back
        photos: photosWithUrls,
      },
    })
  } catch (error) {
    console.error('Get public gallery error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
