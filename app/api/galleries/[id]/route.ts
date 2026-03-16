import { NextRequest, NextResponse } from 'next/server'
import { requirePhotographer } from '@/lib/middleware'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const updateGallerySchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  password: z.string().optional().nullable(),
  expirationDate: z.string().optional().nullable(),
  coverImage: z.string().optional().nullable(),
})

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const payload = await requirePhotographer(request)
    
    if (payload instanceof NextResponse) {
      return payload
    }

    const gallery = await prisma.gallery.findFirst({
      where: {
        id: params.id,
        photographerId: payload.userId,
      },
      include: {
        photos: {
          orderBy: {
            order: 'asc',
          },
        },
        _count: {
          select: {
            photos: true,
            favorites: true,
            selections: true,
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

    return NextResponse.json({ gallery })
  } catch (error) {
    console.error('Get gallery error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const payload = await requirePhotographer(request)
    
    if (payload instanceof NextResponse) {
      return payload
    }

    const body = await request.json()
    const data = updateGallerySchema.parse(body)

    const updateData: any = {}
    if (data.title !== undefined) updateData.title = data.title
    if (data.description !== undefined) updateData.description = data.description
    if (data.password !== undefined) updateData.password = data.password
    if (data.expirationDate !== undefined) {
      updateData.expirationDate = data.expirationDate ? new Date(data.expirationDate) : null
    }
    if (data.coverImage !== undefined) updateData.coverImage = data.coverImage

    const gallery = await prisma.gallery.updateMany({
      where: {
        id: params.id,
        photographerId: payload.userId,
      },
      data: updateData,
    })

    if (gallery.count === 0) {
      return NextResponse.json(
        { error: 'Gallery not found' },
        { status: 404 }
      )
    }

    const updatedGallery = await prisma.gallery.findUnique({
      where: { id: params.id },
    })

    return NextResponse.json({ gallery: updatedGallery })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Update gallery error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const payload = await requirePhotographer(request)
    
    if (payload instanceof NextResponse) {
      return payload
    }

    const gallery = await prisma.gallery.deleteMany({
      where: {
        id: params.id,
        photographerId: payload.userId,
      },
    })

    if (gallery.count === 0) {
      return NextResponse.json(
        { error: 'Gallery not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ message: 'Gallery deleted successfully' })
  } catch (error) {
    console.error('Delete gallery error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
