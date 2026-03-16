import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/db'
import PhotoUpload from '@/components/dashboard/photo-upload'
import PhotoGrid from '@/components/dashboard/photo-grid'
import ClientSelections from '@/components/dashboard/client-selections'

export default async function GalleryDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  const gallery = await prisma.gallery.findFirst({
    where: {
      id: params.id,
      photographerId: user.userId,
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
    redirect('/dashboard')
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">{gallery.title}</h1>
        {gallery.description && (
          <p className="text-gray-600">{gallery.description}</p>
        )}
        <div className="flex gap-4 mt-4 text-sm text-gray-500">
          <span>{gallery._count.photos} photos</span>
          <span>{gallery._count.favorites} favorites</span>
          <span>{gallery._count.selections} selections</span>
        </div>
      </div>

      {/* Client Selections Section */}
      <div className="mb-8">
        <ClientSelections galleryId={gallery.id} />
      </div>

      <div className="mb-6">
        <PhotoUpload galleryId={gallery.id} />
      </div>

      <PhotoGrid galleryId={gallery.id} initialPhotos={gallery.photos} />
    </div>
  )
}
