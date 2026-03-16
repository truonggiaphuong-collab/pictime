import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import bcrypt from 'bcryptjs'

// Simple admin check - in production, use proper authentication
const ADMIN_SECRET = process.env.ADMIN_SECRET || 'dev-seed-secret-change-in-production'

export async function GET(request: NextRequest) {
  try {
    const secret = request.nextUrl.searchParams.get('secret')
    
    if (secret !== ADMIN_SECRET) {
      return NextResponse.json(
        { error: 'Unauthorized. Add ?secret=dev-seed-secret-change-in-production' },
        { status: 401 }
      )
    }

    return NextResponse.json({
      message: 'Use POST method to seed database',
      instructions: 'POST to this endpoint with secret in body or query',
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}))
    const secret = body.secret || request.nextUrl.searchParams.get('secret')
    
    if (secret !== ADMIN_SECRET) {
      return NextResponse.json(
        { error: 'Unauthorized. Provide secret in body: { "secret": "dev-seed-secret-change-in-production" }' },
        { status: 401 }
      )
    }

    console.log('🌱 Starting database seed...')

    // Clean existing data
    console.log('🧹 Cleaning existing data...')
    await prisma.download.deleteMany()
    await prisma.selection.deleteMany()
    await prisma.favorite.deleteMany()
    await prisma.photo.deleteMany()
    await prisma.gallery.deleteMany()
    await prisma.user.deleteMany()

    // Create photographer account
    console.log('👤 Creating photographer account...')
    const hashedPassword = await bcrypt.hash('123456', 10)
    
    const photographer = await prisma.user.create({
      data: {
        email: 'admin@test.com',
        password: hashedPassword,
        name: 'Demo Photographer',
        role: 'PHOTOGRAPHER',
      },
    })

    console.log(`✅ Created photographer: ${photographer.email}`)

    // Create demo galleries
    console.log('📸 Creating demo galleries...')
    const gallery1 = await prisma.gallery.create({
      data: {
        title: 'Wedding Photography - Sarah & John',
        slug: 'wedding-sarah-john-2024',
        description: 'Beautiful wedding celebration captured in stunning detail. Select your favorite moments!',
        photographerId: photographer.id,
        password: null,
        expirationDate: null,
      },
    })

    const gallery2 = await prisma.gallery.create({
      data: {
        title: 'Portrait Session - Spring Collection',
        slug: 'portrait-spring-2024',
        description: 'Elegant portrait session showcasing natural beauty and artistic composition.',
        photographerId: photographer.id,
        password: null,
        expirationDate: null,
      },
    })

    console.log(`✅ Created 2 galleries`)

    // Create 20 sample photos for gallery 1
    console.log('🖼️  Creating photos for gallery 1...')
    const gallery1Photos = []
    for (let i = 1; i <= 20; i++) {
      const widths = [3000, 4000, 3500]
      const heights = [2000, 3000, 4000, 2500]
      const width = widths[Math.floor(Math.random() * widths.length)]
      const height = heights[Math.floor(Math.random() * heights.length)]
      
      const photo = await prisma.photo.create({
        data: {
          galleryId: gallery1.id,
          fileUrl: `photos/demo-gallery1-${i}-original.jpg`,
          thumbnailUrl: `thumbnails/demo-gallery1-${i}-thumb.jpg`,
          previewUrl: `previews/demo-gallery1-${i}-preview.jpg`,
          width,
          height,
          fileSize: Math.floor(Math.random() * 2000000) + 1500000,
          order: i - 1,
        },
      })
      gallery1Photos.push(photo)
    }

    // Create 20 sample photos for gallery 2
    console.log('🖼️  Creating photos for gallery 2...')
    const gallery2Photos = []
    for (let i = 1; i <= 20; i++) {
      const widths = [3000, 4000, 3500]
      const heights = [2000, 3000, 4000, 2500]
      const width = widths[Math.floor(Math.random() * widths.length)]
      const height = heights[Math.floor(Math.random() * heights.length)]
      
      const photo = await prisma.photo.create({
        data: {
          galleryId: gallery2.id,
          fileUrl: `photos/demo-gallery2-${i}-original.jpg`,
          thumbnailUrl: `thumbnails/demo-gallery2-${i}-thumb.jpg`,
          previewUrl: `previews/demo-gallery2-${i}-preview.jpg`,
          width,
          height,
          fileSize: Math.floor(Math.random() * 2000000) + 1500000,
          order: i - 1,
        },
      })
      gallery2Photos.push(photo)
    }

    console.log(`✅ Created ${gallery1Photos.length + gallery2Photos.length} photos`)

    // Create demo client interactions
    console.log('💝 Creating demo interactions...')
    const clientSessionId = 'demo-client-session-123'
    
    await Promise.all([
      prisma.favorite.create({
        data: {
          photoId: gallery1Photos[0].id,
          galleryId: gallery1.id,
          clientSessionId,
        },
      }),
      prisma.favorite.create({
        data: {
          photoId: gallery1Photos[1].id,
          galleryId: gallery1.id,
          clientSessionId,
        },
      }),
      prisma.selection.create({
        data: {
          photoId: gallery1Photos[0].id,
          galleryId: gallery1.id,
          clientSessionId,
        },
      }),
    ])

    console.log('✅ Seed completed!')

    return NextResponse.json({
      success: true,
      message: 'Database seeded successfully',
      data: {
        photographer: {
          email: photographer.email,
          password: '123456',
        },
        galleries: [
          {
            title: gallery1.title,
            slug: gallery1.slug,
            url: `${process.env.NEXT_PUBLIC_APP_URL}/gallery/${gallery1.slug}`,
          },
          {
            title: gallery2.title,
            slug: gallery2.slug,
            url: `${process.env.NEXT_PUBLIC_APP_URL}/gallery/${gallery2.slug}`,
          },
        ],
        photos: gallery1Photos.length + gallery2Photos.length,
      },
    })
  } catch (error: any) {
    console.error('❌ Seed error:', error)
    return NextResponse.json(
      { 
        error: 'Seed failed',
        message: error.message,
        details: error.stack,
      },
      { status: 500 }
    )
  }
}
