'use client'

import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import GalleryViewer from '@/components/gallery/gallery-viewer'
import PasswordPrompt from '@/components/gallery/password-prompt'

export default function PublicGalleryPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const slug = params.slug as string
  const [gallery, setGallery] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [passwordRequired, setPasswordRequired] = useState(false)
  const [clientSessionId, setClientSessionId] = useState<string>('')

  useEffect(() => {
    // Generate or retrieve client session ID
    let sessionId = localStorage.getItem('clientSessionId')
    if (!sessionId) {
      sessionId = `client_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`
      localStorage.setItem('clientSessionId', sessionId)
    }
    setClientSessionId(sessionId)

    // Check if password is provided in URL
    const password = searchParams.get('password')
    loadGallery(password || undefined)
  }, [slug, searchParams])

  const loadGallery = async (password?: string) => {
    try {
      const url = password
        ? `/api/public/gallery/${slug}?password=${password}`
        : `/api/public/gallery/${slug}`
      
      const response = await fetch(url)
      const data = await response.json()

      if (!response.ok) {
        if (response.status === 401) {
          setPasswordRequired(true)
        } else {
          throw new Error(data.error || 'Failed to load gallery')
        }
        return
      }

      setGallery(data.gallery)
      setPasswordRequired(false)
    } catch (error) {
      console.error('Error loading gallery:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordSubmit = (password: string) => {
    loadGallery(password)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading gallery...</p>
        </div>
      </div>
    )
  }

  if (passwordRequired) {
    return <PasswordPrompt onSubmit={handlePasswordSubmit} />
  }

  if (!gallery) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Gallery not found</h1>
          <p className="text-gray-600">The gallery you're looking for doesn't exist or has expired.</p>
        </div>
      </div>
    )
  }

  return (
    <GalleryViewer gallery={gallery} clientSessionId={clientSessionId} />
  )
}
