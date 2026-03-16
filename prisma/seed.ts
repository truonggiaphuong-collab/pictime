import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import fs from 'fs/promises'
import path from 'path'

const prisma = new PrismaClient()

// Create placeholder images for demo
async function createPlaceholderImage(width: number, height: number, filename: string) {
  const uploadsDir = path.join(process.cwd(), 'uploads')
  const photosDir = path.join(uploadsDir, 'photos')
  const thumbnailsDir = path.join(uploadsDir, 'thumbnails')
  const previewsDir = path.join(uploadsDir, 'previews')

  await fs.mkdir(photosDir, { recursive: true })
  await fs.mkdir(thumbnailsDir, { recursive: true })
  await fs.mkdir(previewsDir, { recursive: true })

  // Create a simple SVG placeholder
  const svg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#f3f4f6"/>
      <text x="50%" y="50%" font-family="Arial" font-size="24" fill="#9ca3af" text-anchor="middle" dominant-baseline="middle">
        ${width}x${height}
      </text>
    </svg>
  `.trim()

  // For demo, we'll use placeholder paths
  // In a real scenario, you'd generate actual images
  return {
    original: `photos/${filename}`,
    thumbnail: `thumbnails/${filename.replace('.jpg', '-thumb.jpg')}`,
    preview: `previews/${filename.replace('.jpg', '-preview.jpg')}`,
  }
}

async function main() {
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

  console.log(`✅ Created photographer: ${photographer.email} (password: 123456)`)

  // Create first demo gallery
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

  // Create second demo gallery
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

  console.log(`✅ Created gallery 1: ${gallery1.title}`)
  console.log(`✅ Created gallery 2: ${gallery2.title}`)

  // Create 20 sample photos for gallery 1
  console.log('🖼️  Creating 20 photos for gallery 1...')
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
        fileSize: Math.floor(Math.random() * 2000000) + 1500000, // 1.5-3.5 MB
        order: i - 1,
      },
    })
    gallery1Photos.push(photo)
  }

  // Create 20 sample photos for gallery 2
  console.log('🖼️  Creating 20 photos for gallery 2...')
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

  console.log(`✅ Created ${gallery1Photos.length + gallery2Photos.length} photos total`)

  // Create some demo client interactions for gallery 1
  console.log('💝 Creating demo client interactions...')
  
  const clientSessionId = 'demo-client-session-123'
  
  // Mark some photos as favorites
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
    prisma.favorite.create({
      data: {
        photoId: gallery1Photos[2].id,
        galleryId: gallery1.id,
        clientSessionId,
      },
    }),
  ])

  // Select some photos
  await Promise.all([
    prisma.selection.create({
      data: {
        photoId: gallery1Photos[0].id,
        galleryId: gallery1.id,
        clientSessionId,
      },
    }),
    prisma.selection.create({
      data: {
        photoId: gallery1Photos[1].id,
        galleryId: gallery1.id,
        clientSessionId,
      },
    }),
  ])

  console.log('✅ Created demo favorites and selections')

  console.log('\n✨ Seed completed successfully!')
  console.log('\n📋 Summary:')
  console.log(`   - Photographer: ${photographer.email}`)
  console.log(`   - Password: 123456`)
  console.log(`   - Galleries: 2`)
  console.log(`   - Photos: ${gallery1Photos.length + gallery2Photos.length}`)
  console.log(`   - Gallery 1: ${gallery1.title}`)
  console.log(`   - Gallery 2: ${gallery2.title}`)
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
