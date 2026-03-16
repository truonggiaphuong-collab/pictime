'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Download, CheckCircle2, Heart, Send, Check } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface ToolbarProps {
  selectionCount: number
  favoritesCount?: number
  galleryId: string
  clientSessionId: string
  onDownload: () => void
}

export default function Toolbar({
  selectionCount,
  favoritesCount = 0,
  galleryId,
  clientSessionId,
  onDownload,
}: ToolbarProps) {
  const { toast } = useToast()
  const [isVisible, setIsVisible] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  useEffect(() => {
    setIsVisible(selectionCount > 0)
  }, [selectionCount])

  useEffect(() => {
    // Check if selections have been submitted
    fetch(`/api/public/selections/submit?galleryId=${galleryId}&clientSessionId=${clientSessionId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.submitted) {
          setIsSubmitted(true)
        }
      })
      .catch(() => {})
  }, [galleryId, clientSessionId])

  const handleDownload = async () => {
    setIsDownloading(true)
    try {
      await onDownload()
    } finally {
      setTimeout(() => setIsDownloading(false), 1000)
    }
  }

  const handleSubmit = async () => {
    if (selectionCount === 0) {
      toast({
        title: 'No selections',
        description: 'Please select at least one photo before submitting.',
        variant: 'destructive',
      })
      return
    }

    setIsSubmitting(true)
    try {
      const response = await fetch('/api/public/selections/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          galleryId,
          clientSessionId,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit selection')
      }

      setIsSubmitted(true)
      toast({
        title: 'Selection submitted!',
        description: `Your selection of ${selectionCount} photo${selectionCount === 1 ? '' : 's'} has been submitted to the photographer.`,
      })
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to submit selection',
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isVisible) return null

  return (
    <div
      className={`fixed bottom-8 right-8 z-40 transition-all duration-500 ease-out ${
        isVisible
          ? 'opacity-100 translate-y-0'
          : 'opacity-0 translate-y-4 pointer-events-none'
      }`}
    >
      <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 p-4 flex flex-col gap-3 animate-in slide-in-from-bottom-4 duration-500">
        {/* Selection count */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center shadow-lg">
              <CheckCircle2 className="h-5 w-5 text-white" />
            </div>
            {selectionCount > 0 && (
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center text-xs font-bold text-white animate-in zoom-in duration-300">
                {selectionCount}
              </div>
            )}
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">
              {selectionCount} {selectionCount === 1 ? 'photo' : 'photos'} selected
            </p>
            {favoritesCount > 0 && (
              <p className="text-xs text-gray-500 flex items-center gap-1">
                <Heart className="h-3 w-3 fill-red-500 text-red-500" />
                {favoritesCount} favorites
              </p>
            )}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-2">
          <Button
            onClick={handleDownload}
            disabled={isDownloading}
            variant="outline"
            className="flex-1"
          >
            {isDownloading ? (
              <>
                <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin mr-2" />
                Downloading...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Download
              </>
            )}
          </Button>
          {!isSubmitted ? (
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || selectionCount === 0}
              className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Submit Selection
                </>
              )}
            </Button>
          ) : (
            <Button
              disabled
              className="flex-1 bg-green-500 text-white cursor-not-allowed"
            >
              <Check className="mr-2 h-4 w-4" />
              Submitted
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
