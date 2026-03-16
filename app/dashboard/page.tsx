import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/db'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import GalleryCard from '@/components/dashboard/gallery-card'

export default async function DashboardPage() {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  const galleries = await prisma.gallery.findMany({
    where: {
      photographerId: user.userId,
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">My Galleries</h1>
          <p className="text-gray-600 mt-1">
            Manage your photo galleries and share with clients
          </p>
        </div>
        <Link href="/dashboard/galleries/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Gallery
          </Button>
        </Link>
      </div>

      {galleries.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border-2 border-dashed">
          <p className="text-gray-500 mb-4">No galleries yet</p>
          <Link href="/dashboard/galleries/new">
            <Button>Create your first gallery</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {galleries.map((gallery) => (
            <GalleryCard key={gallery.id} gallery={gallery} />
          ))}
        </div>
      )}
    </div>
  )
}
