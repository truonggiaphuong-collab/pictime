import { NextRequest, NextResponse } from 'next/server'
import { requirePhotographer } from '@/lib/middleware'
import { prisma } from '@/lib/db'
import { processImage } from '@/lib/storage'

export async function POST(request: NextRequest) {
  try {
    const payload = await requirePhotographer(request)
    
    if (payload instanceof NextResponse) {
      return payload
    }

    const formData = await request.formData()
    const file = formData.get('file') as File
    const galleryId = formData.get('galleryId') as string

    if (!file || !galleryId) {
      return NextResponse.json(
        { error: 'Missing file or galleryId' },
        { status: 400 }
      )
    }

    // Verify gallery ownership
    const gallery = await prisma.gallery.findFirst({
      where: {
        id: galleryId,
        photographerId: payload.userId,
      },
    })

    if (!gallery) {
      return NextResponse.json(
        { error: 'Gallery not found' },
        { status: 404 }
      )
    }

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Process image
    const uploadResult = await processImage(buffer)

    // Get current max order
    const maxOrder = await prisma.photo.aggregate({
      where: { galleryId },
      _max: { order: true },
    })

    // Save to database
    const photo = await prisma.photo.create({
      data: {
        galleryId,
        fileUrl: uploadResult.fileUrl,
        thumbnailUrl: uploadResult.thumbnailUrl,
        previewUrl: uploadResult.previewUrl,
        width: uploadResult.width,
        height: uploadResult.height,
        fileSize: uploadResult.fileSize,
        order: (maxOrder._max.order ?? -1) + 1,
      },
    })

    return NextResponse.json({ photo }, { status: 201 })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
