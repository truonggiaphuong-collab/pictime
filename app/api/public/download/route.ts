import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { generateSignedUrl } from '@/lib/storage'
import JSZip from 'jszip'
import { z } from 'zod'
import fs from 'fs/promises'
import path from 'path'

const downloadSchema = z.object({
  galleryId: z.string(),
  clientSessionId: z.string(),
  photoIds: z.array(z.string()).optional(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { galleryId, clientSessionId, photoIds } = downloadSchema.parse(body)

    // Get gallery
    const gallery = await prisma.gallery.findUnique({
      where: { id: galleryId },
    })

    if (!gallery) {
      return NextResponse.json(
        { error: 'Gallery not found' },
        { status: 404 }
      )
    }

    // Get photos
    const whereClause: any = { galleryId }
    if (photoIds && photoIds.length > 0) {
      whereClause.id = { in: photoIds }
    } else {
      // Get selected photos if no photoIds provided
      const selections = await prisma.selection.findMany({
        where: {
          galleryId,
          clientSessionId,
        },
        select: { photoId: true },
      })
      whereClause.id = { in: selections.map(s => s.photoId) }
    }

    const photos = await prisma.photo.findMany({
      where: whereClause,
    })

    if (photos.length === 0) {
      return NextResponse.json(
        { error: 'No photos to download' },
        { status: 400 }
      )
    }

    // Create ZIP
    const zip = new JSZip()
    
    // Generate URLs and fetch images
    const USE_S3 = process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY && process.env.AWS_S3_BUCKET
    
    const imagePromises = photos.map(async (photo) => {
      if (USE_S3) {
        const signedUrl = await generateSignedUrl(photo.fileUrl, 3600)
        const response = await fetch(signedUrl)
        const buffer = await response.arrayBuffer()
        return {
          filename: `${photo.id}.jpg`,
          data: buffer,
        }
      } else {
        // Local file storage
        const filePath = path.join(process.cwd(), 'uploads', 'photos', photo.fileUrl)
        const buffer = await fs.readFile(filePath)
        return {
          filename: `${photo.id}.jpg`,
          data: buffer,
        }
      }
    })

    const images = await Promise.all(imagePromises)
    
    images.forEach(({ filename, data }) => {
      zip.file(filename, data)
    })

    // Generate ZIP buffer
    const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' })

    // Record download
    await prisma.download.create({
      data: {
        galleryId,
        clientSessionId,
        photoIds: photos.map(p => p.id),
      },
    })

    // Return ZIP file
    return new NextResponse(zipBuffer, {
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${gallery.slug}-photos.zip"`,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Download error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
