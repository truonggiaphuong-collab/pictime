import { NextRequest, NextResponse } from 'next/server'
import { requirePhotographer } from '@/lib/middleware'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const reorderSchema = z.object({
  photoIds: z.array(z.string()),
})

export async function POST(request: NextRequest) {
  try {
    const payload = await requirePhotographer(request)
    
    if (payload instanceof NextResponse) {
      return payload
    }

    const body = await request.json()
    const { photoIds } = reorderSchema.parse(body)

    // Verify all photos belong to photographer
    const photos = await prisma.photo.findMany({
      where: {
        id: { in: photoIds },
        gallery: {
          photographerId: payload.userId,
        },
      },
    })

    if (photos.length !== photoIds.length) {
      return NextResponse.json(
        { error: 'Some photos not found or unauthorized' },
        { status: 403 }
      )
    }

    // Update order
    await Promise.all(
      photoIds.map((photoId, index) =>
        prisma.photo.update({
          where: { id: photoId },
          data: { order: index },
        })
      )
    )

    return NextResponse.json({ message: 'Photos reordered successfully' })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Reorder photos error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
