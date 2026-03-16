import { NextRequest, NextResponse } from 'next/server'
import { requirePhotographer } from '@/lib/middleware'
import { prisma } from '@/lib/db'

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const payload = await requirePhotographer(request)
    
    if (payload instanceof NextResponse) {
      return payload
    }

    const photo = await prisma.photo.findFirst({
      where: {
        id: params.id,
        gallery: {
          photographerId: payload.userId,
        },
      },
    })

    if (!photo) {
      return NextResponse.json(
        { error: 'Photo not found' },
        { status: 404 }
      )
    }

    await prisma.photo.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: 'Photo deleted successfully' })
  } catch (error) {
    console.error('Delete photo error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
