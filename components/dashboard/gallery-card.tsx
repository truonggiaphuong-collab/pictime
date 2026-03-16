'use client'

import Link from 'next/link'
import { Gallery } from '@prisma/client'
import { Button } from '@/components/ui/button'
import { Eye, Image, Heart, Download } from 'lucide-react'

interface GalleryCardProps {
  gallery: Gallery & {
    _count: {
      photos: number
      favorites: number
      selections: number
    }
  }
}

export default function GalleryCard({ gallery }: GalleryCardProps) {
  const shareUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/gallery/${gallery.slug}`

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl)
  }

  return (
    <div className="bg-white rounded-lg border overflow-hidden hover:shadow-lg transition-shadow">
      {gallery.coverImage ? (
        <div className="aspect-video bg-gray-200 relative">
          <img
            src={gallery.coverImage}
            alt={gallery.title}
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        <div className="aspect-video bg-gray-100 flex items-center justify-center">
          <Image className="h-12 w-12 text-gray-400" />
        </div>
      )}
      
      <div className="p-6">
        <h3 className="text-lg font-semibold mb-2">{gallery.title}</h3>
        {gallery.description && (
          <p className="text-sm text-gray-600 mb-4 line-clamp-2">
            {gallery.description}
          </p>
        )}
        
        <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
          <div className="flex items-center gap-1">
            <Image className="h-4 w-4" />
            <span>{gallery._count.photos}</span>
          </div>
          <div className="flex items-center gap-1">
            <Heart className="h-4 w-4" />
            <span>{gallery._count.favorites}</span>
          </div>
          <div className="flex items-center gap-1">
            <Download className="h-4 w-4" />
            <span>{gallery._count.selections}</span>
          </div>
        </div>

        <div className="flex gap-2">
          <Link href={`/dashboard/galleries/${gallery.id}`} className="flex-1">
            <Button variant="outline" className="w-full">
              Manage
            </Button>
          </Link>
          <Link href={`/gallery/${gallery.slug}`} target="_blank" className="flex-1">
            <Button variant="outline" className="w-full">
              <Eye className="mr-2 h-4 w-4" />
              View
            </Button>
          </Link>
        </div>

        <div className="mt-3 pt-3 border-t">
          <p className="text-xs text-gray-500 mb-1">Share link:</p>
          <div className="flex gap-2">
            <input
              type="text"
              value={shareUrl}
              readOnly
              className="flex-1 text-xs px-2 py-1 border rounded bg-gray-50"
              onClick={(e) => (e.target as HTMLInputElement).select()}
            />
            <Button
              size="sm"
              variant="ghost"
              onClick={handleCopyLink}
            >
              Copy
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
