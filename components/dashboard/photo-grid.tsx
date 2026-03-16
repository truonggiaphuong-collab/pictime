'use client'

import { useState } from 'react'
import { Photo } from '@prisma/client'
import { Button } from '@/components/ui/button'
import { Trash2 } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { useRouter } from 'next/navigation'

interface PhotoGridProps {
  galleryId: string
  initialPhotos: Photo[]
}

export default function PhotoGrid({ galleryId, initialPhotos }: PhotoGridProps) {
  const [photos, setPhotos] = useState(initialPhotos)
  const { toast } = useToast()
  const router = useRouter()

  const handleDelete = async (photoId: string) => {
    if (!confirm('Are you sure you want to delete this photo?')) {
      return
    }

    try {
      const response = await fetch(`/api/photos/${photoId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to delete photo')
      }

      setPhotos(photos.filter((p) => p.id !== photoId))
      toast({
        title: 'Success',
        description: 'Photo deleted successfully',
      })
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete photo',
        variant: 'destructive',
      })
    }
  }

  if (photos.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg border-2 border-dashed">
        <p className="text-gray-500">No photos in this gallery yet</p>
        <p className="text-sm text-gray-400 mt-2">
          Upload photos using the form above
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {photos.map((photo) => (
        <div
          key={photo.id}
          className="group relative aspect-square bg-gray-100 rounded-lg overflow-hidden"
        >
          <img
            src={`/api/public/image?key=${photo.thumbnailUrl}`}
            alt="Photo"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
            <Button
              variant="destructive"
              size="icon"
              onClick={() => handleDelete(photo.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  )
}
