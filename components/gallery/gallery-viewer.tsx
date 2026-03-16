'use client'

import { useState, useEffect } from 'react'
import PhotoGrid from './photo-grid'
import Lightbox from './lightbox'
import Toolbar from './toolbar'

interface GalleryViewerProps {
  gallery: any
  clientSessionId: string
}

export default function GalleryViewer({ gallery, clientSessionId }: GalleryViewerProps) {
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null)
  const [favorites, setFavorites] = useState<Set<string>>(new Set())
  const [selections, setSelections] = useState<Set<string>>(new Set())
  const [loadingFavorites, setLoadingFavorites] = useState(true)
  const [loadingSelections, setLoadingSelections] = useState(true)

  useEffect(() => {
    // Load favorites
    fetch(`/api/public/favorites?galleryId=${gallery.id}&clientSessionId=${clientSessionId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.favorites) {
          setFavorites(new Set(data.favorites))
        }
        setLoadingFavorites(false)
      })
      .catch(() => setLoadingFavorites(false))

    // Load selections
    fetch(`/api/public/selections?galleryId=${gallery.id}&clientSessionId=${clientSessionId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.selections) {
          setSelections(new Set(data.selections))
        }
        setLoadingSelections(false)
      })
      .catch(() => setLoadingSelections(false))
  }, [gallery.id, clientSessionId])

  const toggleFavorite = async (photoId: string) => {
    const isFavorited = favorites.has(photoId)
    const newFavorites = new Set(favorites)

    if (isFavorited) {
      newFavorites.delete(photoId)
      await fetch('/api/public/favorites', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ photoId, clientSessionId }),
      })
    } else {
      newFavorites.add(photoId)
      await fetch('/api/public/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          photoId,
          galleryId: gallery.id,
          clientSessionId,
        }),
      })
    }

    setFavorites(newFavorites)
  }

  const toggleSelection = async (photoId: string) => {
    const isSelected = selections.has(photoId)
    const newSelections = new Set(selections)

    if (isSelected) {
      newSelections.delete(photoId)
      await fetch('/api/public/selections', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ photoId, clientSessionId }),
      })
    } else {
      newSelections.add(photoId)
      await fetch('/api/public/selections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          photoId,
          galleryId: gallery.id,
          clientSessionId,
        }),
      })
    }

    setSelections(newSelections)
  }

  const handleDownload = async () => {
    try {
      const photoIds = selections.size > 0 
        ? Array.from(selections)
        : undefined

      const response = await fetch('/api/public/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          galleryId: gallery.id,
          clientSessionId,
          photoIds,
        }),
      })

      if (!response.ok) {
        throw new Error('Download failed')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${gallery.slug}-photos.zip`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error('Download error:', error)
      alert('Failed to download photos')
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Elegant header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
        <div className="text-center animate-in fade-in slide-in-from-top-4 duration-700">
          <h1 className="text-5xl md:text-6xl font-light tracking-tight mb-4 text-gray-900">
            {gallery.title}
          </h1>
          {gallery.description && (
            <p className="text-lg md:text-xl text-gray-600 font-light max-w-2xl mx-auto">
              {gallery.description}
            </p>
          )}
        </div>
      </div>

      {/* Photo grid with masonry layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <PhotoGrid
          photos={gallery.photos}
          favorites={favorites}
          selections={selections}
          onPhotoClick={(index) => setSelectedPhotoIndex(index)}
          onToggleFavorite={toggleFavorite}
          onToggleSelection={toggleSelection}
        />
      </div>

      {/* Floating toolbar */}
      <Toolbar
        selectionCount={selections.size}
        favoritesCount={favorites.size}
        galleryId={gallery.id}
        clientSessionId={clientSessionId}
        onDownload={handleDownload}
      />

      {/* Cinematic lightbox */}
      {selectedPhotoIndex !== null && (
        <Lightbox
          photos={gallery.photos}
          initialIndex={selectedPhotoIndex}
          favorites={favorites}
          selections={selections}
          onClose={() => setSelectedPhotoIndex(null)}
          onToggleFavorite={toggleFavorite}
          onToggleSelection={toggleSelection}
          onNavigate={(index) => setSelectedPhotoIndex(index)}
        />
      )}
    </div>
  )
}
