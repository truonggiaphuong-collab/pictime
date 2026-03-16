'use client'

import { useEffect, useState, useRef } from 'react'
import { X, ChevronLeft, ChevronRight, Heart, Check, Download } from 'lucide-react'

interface Photo {
  id: string
  previewUrl: string
  fileUrl: string
}

interface LightboxProps {
  photos: Photo[]
  initialIndex: number
  favorites: Set<string>
  selections: Set<string>
  onClose: () => void
  onToggleFavorite: (photoId: string) => void
  onToggleSelection: (photoId: string) => void
  onNavigate: (index: number) => void
}

export default function Lightbox({
  photos,
  initialIndex,
  favorites,
  selections,
  onClose,
  onToggleFavorite,
  onToggleSelection,
  onNavigate,
}: LightboxProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex)
  const [imageLoaded, setImageLoaded] = useState(false)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [touchStart, setTouchStart] = useState<number | null>(null)
  const [touchEnd, setTouchEnd] = useState<number | null>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // Minimum swipe distance (in px)
  const minSwipeDistance = 50

  useEffect(() => {
    setCurrentIndex(initialIndex)
    setImageLoaded(false)
    setIsTransitioning(false)
  }, [initialIndex])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowLeft' && !isTransitioning) {
        handlePrevious()
      } else if (e.key === 'ArrowRight' && !isTransitioning) {
        handleNext()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'unset'
    }
  }, [currentIndex, isTransitioning])

  const handlePrevious = () => {
    if (isTransitioning) return
    setIsTransitioning(true)
    setImageLoaded(false)
    const newIndex = currentIndex > 0 ? currentIndex - 1 : photos.length - 1
    setCurrentIndex(newIndex)
    onNavigate(newIndex)
    setTimeout(() => setIsTransitioning(false), 500)
  }

  const handleNext = () => {
    if (isTransitioning) return
    setIsTransitioning(true)
    setImageLoaded(false)
    const newIndex = currentIndex < photos.length - 1 ? currentIndex + 1 : 0
    setCurrentIndex(newIndex)
    onNavigate(newIndex)
    setTimeout(() => setIsTransitioning(false), 500)
  }

  // Touch handlers for swipe
  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null)
    setTouchStart(e.targetTouches[0].clientX)
  }

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX)
  }

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return
    
    const distance = touchStart - touchEnd
    const isLeftSwipe = distance > minSwipeDistance
    const isRightSwipe = distance < -minSwipeDistance

    if (isLeftSwipe) {
      handleNext()
    } else if (isRightSwipe) {
      handlePrevious()
    }
  }

  const currentPhoto = photos[currentIndex]
  const isFavorited = favorites.has(currentPhoto.id)
  const isSelected = selections.has(currentPhoto.id)

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex items-center justify-center animate-in fade-in duration-300"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onClick={(e) => {
        // Close on backdrop click
        if (e.target === containerRef.current) {
          onClose()
        }
      }}
    >
      {/* Cinematic dark overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/80 to-black/50" />

      {/* Close button - elegant */}
      <button
        onClick={onClose}
        className="absolute top-6 right-6 z-20 p-3 text-white/90 hover:text-white hover:bg-white/10 rounded-full transition-all duration-300 backdrop-blur-sm group"
        aria-label="Close"
      >
        <X className="h-6 w-6 group-hover:scale-110 transition-transform" />
      </button>

      {/* Navigation buttons - cinematic */}
      {photos.length > 1 && (
        <>
          <button
            onClick={(e) => {
              e.stopPropagation()
              handlePrevious()
            }}
            disabled={isTransitioning}
            className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 z-20 p-3 md:p-4 text-white/90 hover:text-white hover:bg-white/10 rounded-full transition-all duration-300 backdrop-blur-sm group disabled:opacity-50 touch-manipulation"
            aria-label="Previous photo"
          >
            <ChevronLeft className="h-6 w-6 md:h-8 md:w-8 group-hover:scale-110 transition-transform" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              handleNext()
            }}
            disabled={isTransitioning}
            className="absolute right-4 md:right-6 top-1/2 -translate-y-1/2 z-20 p-3 md:p-4 text-white/90 hover:text-white hover:bg-white/10 rounded-full transition-all duration-300 backdrop-blur-sm group disabled:opacity-50 touch-manipulation"
            aria-label="Next photo"
          >
            <ChevronRight className="h-6 w-6 md:h-8 md:w-8 group-hover:scale-110 transition-transform" />
          </button>
        </>
      )}

      {/* Image container with smooth transitions */}
      <div className="relative max-w-[95vw] max-h-[95vh] w-full h-full flex items-center justify-center p-4 md:p-8">
        {/* Elegant loading animation */}
        {!imageLoaded && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin" />
              <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-r-white/50 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1s' }} />
            </div>
          </div>
        )}

        {/* Image with fade transition */}
        <div className="relative w-full h-full flex items-center justify-center">
          <img
            ref={imageRef}
            src={currentPhoto.previewUrl}
            alt=""
            className={`max-w-full max-h-full object-contain transition-all duration-500 ease-in-out ${
              imageLoaded && !isTransitioning
                ? 'opacity-100 scale-100'
                : 'opacity-0 scale-95'
            }`}
            onLoad={() => {
              setImageLoaded(true)
              setIsTransitioning(false)
            }}
            style={{
              filter: 'drop-shadow(0 20px 40px rgba(0, 0, 0, 0.5))',
            }}
          />
        </div>
      </div>

      {/* Floating toolbar - premium design */}
      <div className="absolute bottom-6 md:bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-2 md:gap-3">
        <button
          onClick={(e) => {
            e.stopPropagation()
            onToggleFavorite(currentPhoto.id)
          }}
          className={`p-3 md:p-4 rounded-full backdrop-blur-md transition-all duration-300 touch-manipulation ${
            isFavorited
              ? 'bg-red-500/90 text-white shadow-lg scale-110'
              : 'bg-white/10 text-white/90 hover:bg-white/20 hover:scale-110 active:scale-95'
          }`}
          aria-label={isFavorited ? 'Remove favorite' : 'Add favorite'}
        >
          <Heart
            className={`h-5 w-5 md:h-6 md:w-6 transition-all ${
              isFavorited ? 'fill-current' : ''
            }`}
          />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onToggleSelection(currentPhoto.id)
          }}
          className={`p-3 md:p-4 rounded-full backdrop-blur-md transition-all duration-300 touch-manipulation ${
            isSelected
              ? 'bg-blue-500/90 text-white shadow-lg scale-110'
              : 'bg-white/10 text-white/90 hover:bg-white/20 hover:scale-110 active:scale-95'
          }`}
          aria-label={isSelected ? 'Deselect' : 'Select'}
        >
          <Check
            className={`h-5 w-5 md:h-6 md:w-6 transition-all ${
              isSelected ? 'fill-current' : ''
            }`}
          />
        </button>
        <button
          onClick={async (e) => {
            e.stopPropagation()
            try {
              const response = await fetch(currentPhoto.fileUrl)
              const blob = await response.blob()
              const url = window.URL.createObjectURL(blob)
              const link = document.createElement('a')
              link.href = url
              link.download = `${currentPhoto.id}.jpg`
              document.body.appendChild(link)
              link.click()
              window.URL.revokeObjectURL(url)
              document.body.removeChild(link)
            } catch (error) {
              console.error('Download error:', error)
            }
          }}
          className="p-3 md:p-4 rounded-full backdrop-blur-md bg-white/10 text-white/90 hover:bg-white/20 hover:scale-110 active:scale-95 transition-all duration-300 touch-manipulation"
          aria-label="Download photo"
        >
          <Download className="h-5 w-5 md:h-6 md:w-6" />
        </button>
      </div>

      {/* Photo counter - elegant typography */}
      <div className="absolute top-4 md:top-6 left-1/2 -translate-x-1/2 z-20 text-white/80 text-xs md:text-sm font-light tracking-wider backdrop-blur-sm bg-black/20 px-3 md:px-4 py-1.5 md:py-2 rounded-full">
        {currentIndex + 1} <span className="text-white/50">/</span> {photos.length}
      </div>

      {/* Progress indicator */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/20 z-20">
        <div
          className="h-full bg-white/50 transition-all duration-500 ease-out"
          style={{
            width: `${((currentIndex + 1) / photos.length) * 100}%`,
          }}
        />
      </div>
    </div>
  )
}
