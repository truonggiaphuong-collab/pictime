import { NextRequest, NextResponse } from 'next/server'
import { requirePhotographer } from '@/lib/middleware'
import { prisma } from '@/lib/db'
import { generateSlug } from '@/lib/utils'
import { z } from 'zod'

const createGallerySchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  password: z.string().optional(),
  expirationDate: z.string().optional(),
})

export async function GET(request: NextRequest) {
  try {
    const payload = await requirePhotographer(request)
    
    if (payload instanceof NextResponse) {
      return payload
    }

    const galleries = await prisma.gallery.findMany({
      where: {
        photographerId: payload.userId,
      },
      include: {
        _count: {
          select: {
            photos: true,
            favorites: true,
            selections: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json({ galleries })
  } catch (error) {
    console.error('Get galleries error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const payload = await requirePhotographer(request)
    
    if (payload instanceof NextResponse) {
      return payload
    }

    const body = await request.json()
    const { title, description, password, expirationDate } = createGallerySchema.parse(body)

    // Generate unique slug
    let slug = generateSlug(title)
    let slugExists = await prisma.gallery.findUnique({ where: { slug } })
    let counter = 1
    
    while (slugExists) {
      slug = `${generateSlug(title)}-${counter}`
      slugExists = await prisma.gallery.findUnique({ where: { slug } })
      counter++
    }

    const gallery = await prisma.gallery.create({
      data: {
        title,
        slug,
        description,
        password: password || null,
        photographerId: payload.userId,
        expirationDate: expirationDate ? new Date(expirationDate) : null,
      },
    })

    return NextResponse.json({ gallery }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Create gallery error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
