'use client'

import { useState, useEffect, useRef } from 'react'
import { Heart, Check } from 'lucide-react'

interface Photo {
  id: string
  thumbnailUrl: string
  previewUrl: string
  fileUrl: string
  width: number
  height: number
}

interface PhotoGridProps {
  photos: Photo[]
  favorites: Set<string>
  selections: Set<string>
  onPhotoClick: (index: number) => void
  onToggleFavorite: (photoId: string) => void
  onToggleSelection: (photoId: string) => void
}

export default function PhotoGrid({
  photos,
  favorites,
  selections,
  onPhotoClick,
  onToggleFavorite,
  onToggleSelection,
}: PhotoGridProps) {
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set())
  const gridRef = useRef<HTMLDivElement>(null)

  const handleImageLoad = (photoId: string) => {
    setLoadedImages((prev) => new Set(prev).add(photoId))
  }

  return (
    <div ref={gridRef} className="masonry-grid">
      {photos.map((photo, index) => {
        const isFavorited = favorites.has(photo.id)
        const isSelected = selections.has(photo.id)
        const isLoaded = loadedImages.has(photo.id)
        
        // Calculate aspect ratio for natural sizing
        const aspectRatio = photo.height / photo.width
        const baseWidth = 250
        const height = Math.round(baseWidth * aspectRatio)

        return (
          <div
            key={photo.id}
            className="masonry-item group relative cursor-pointer overflow-hidden rounded-lg bg-gray-100 transition-all duration-500 hover:scale-[1.02]"
            style={{
              width: '100%',
              height: `${height}px`,
            }}
            onClick={() => onPhotoClick(index)}
          >
            {/* Elegant loading skeleton */}
            {!isLoaded && (
              <div className="absolute inset-0 bg-gradient-to-br from-gray-200 via-gray-100 to-gray-200 animate-shimmer">
                <div className="absolute inset-0 bg-gray-200/50 animate-pulse" />
              </div>
            )}

            {/* Image with hover zoom */}
            <div className="relative w-full h-full overflow-hidden">
              <img
                src={photo.thumbnailUrl}
                alt=""
                className={`w-full h-full object-cover transition-all duration-700 ease-out ${
                  isLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
                } group-hover:scale-110`}
                onLoad={() => handleImageLoad(photo.id)}
                loading="lazy"
                style={{
                  transition: 'opacity 0.5s ease-in-out, transform 0.7s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              />
            </div>

            {/* Premium dark overlay on hover */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
              <div className="flex gap-3 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onToggleFavorite(photo.id)
                  }}
                  className={`p-3 rounded-full backdrop-blur-md transition-all duration-300 ${
                    isFavorited
                      ? 'bg-red-500/90 text-white shadow-lg scale-110'
                      : 'bg-white/90 text-gray-700 hover:bg-white hover:scale-110'
                  }`}
                >
                  <Heart
                    className={`h-5 w-5 transition-all ${
                      isFavorited ? 'fill-current scale-110' : ''
                    }`}
                  />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onToggleSelection(photo.id)
                  }}
                  className={`p-3 rounded-full backdrop-blur-md transition-all duration-300 ${
                    isSelected
                      ? 'bg-blue-500/90 text-white shadow-lg scale-110'
                      : 'bg-white/90 text-gray-700 hover:bg-white hover:scale-110'
                  }`}
                >
                  <Check
                    className={`h-5 w-5 transition-all ${
                      isSelected ? 'fill-current scale-110' : ''
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Selection indicator - elegant badge */}
            {isSelected && (
              <div className="absolute top-3 right-3 w-7 h-7 bg-blue-500 rounded-full flex items-center justify-center shadow-lg animate-in fade-in zoom-in duration-300">
                <Check className="h-4 w-4 text-white" />
              </div>
            )}

            {/* Favorite indicator - subtle heart */}
            {isFavorited && (
              <div className="absolute top-3 left-3 animate-in fade-in zoom-in duration-300">
                <div className="p-1.5 bg-black/40 backdrop-blur-sm rounded-full">
                  <Heart className="h-4 w-4 text-red-400 fill-current drop-shadow-lg" />
                </div>
              </div>
            )}
          </div>
        )
      })}
      
      <style jsx global>{`
        @keyframes shimmer {
          0% {
            background-position: -1000px 0;
          }
          100% {
            background-position: 1000px 0;
          }
        }
        
        .animate-shimmer {
          background: linear-gradient(
            90deg,
            rgba(255, 255, 255, 0) 0%,
            rgba(255, 255, 255, 0.3) 50%,
            rgba(255, 255, 255, 0) 100%
          );
          background-size: 1000px 100%;
          animation: shimmer 2s infinite;
        }
      `}</style>
    </div>
  )
}
