import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const selectionSchema = z.object({
  photoId: z.string(),
  galleryId: z.string(),
  clientSessionId: z.string(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { photoId, galleryId, clientSessionId } = selectionSchema.parse(body)

    // Check if already selected
    const existing = await prisma.selection.findUnique({
      where: {
        photoId_clientSessionId: {
          photoId,
          clientSessionId,
        },
      },
    })

    if (existing) {
      return NextResponse.json({ selection: existing })
    }

    const selection = await prisma.selection.create({
      data: {
        photoId,
        galleryId,
        clientSessionId,
      },
    })

    return NextResponse.json({ selection }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Create selection error:', error)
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

    await prisma.selection.deleteMany({
      where: {
        photoId,
        clientSessionId,
      },
    })

    return NextResponse.json({ message: 'Selection removed' })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Delete selection error:', error)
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

    const selections = await prisma.selection.findMany({
      where: {
        galleryId,
        clientSessionId,
      },
      select: {
        photoId: true,
      },
    })

    return NextResponse.json({
      selections: selections.map(s => s.photoId),
    })
  } catch (error) {
    console.error('Get selections error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
