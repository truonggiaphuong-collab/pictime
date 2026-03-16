import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const favoriteSchema = z.object({
  photoId: z.string(),
  galleryId: z.string(),
  clientSessionId: z.string(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { photoId, galleryId, clientSessionId } = favoriteSchema.parse(body)

    // Check if already favorited
    const existing = await prisma.favorite.findUnique({
      where: {
        photoId_clientSessionId: {
          photoId,
          clientSessionId,
        },
      },
    })

    if (existing) {
      return NextResponse.json({ favorite: existing })
    }

    const favorite = await prisma.favorite.create({
      data: {
        photoId,
        galleryId,
        clientSessionId,
      },
    })

    return NextResponse.json({ favorite }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Create favorite error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json()
    const { photoId, clientSessionId } = z.object({
      photoId: z.string(),
      clientSessionId: z.string(),
    }).parse(body)

    await prisma.favorite.deleteMany({
      where: {
        photoId,
        clientSessionId,
      },
    })

    return NextResponse.json({ message: 'Favorite removed' })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Delete favorite error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const galleryId = request.nextUrl.searchParams.get('galleryId')
    const clientSessionId = request.nextUrl.searchParams.get('clientSessionId')

    if (!galleryId || !clientSessionId) {
      return NextResponse.json(
        { error: 'Missing galleryId or clientSessionId' },
        { status: 400 }
      )
    }

    const favorites = await prisma.favorite.findMany({
      where: {
        galleryId,
        clientSessionId,
      },
      select: {
        photoId: true,
      },
    })

    return NextResponse.json({
      favorites: favorites.map(f => f.photoId),
    })
  } catch (error) {
    console.error('Get favorites error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
