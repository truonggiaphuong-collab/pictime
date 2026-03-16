'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Download, FileText, Heart, CheckCircle2, Calendar } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface ClientSelectionsProps {
  galleryId: string
}

interface ClientData {
  clientSessionId: string
  favorites: any[]
  selections: any[]
  submittedSelections: any[]
  submittedAt: Date | null
}

export default function ClientSelections({ galleryId }: ClientSelectionsProps) {
  const { toast } = useToast()
  const [clientData, setClientData] = useState<ClientData[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'favorites' | 'selections' | 'submitted'>('submitted')

  useEffect(() => {
    loadClientData()
  }, [galleryId])

  const loadClientData = async () => {
    try {
      const response = await fetch(`/api/galleries/${galleryId}/client-data`)
      const data = await response.json()

      if (response.ok) {
        setClientData(data.clientSessions || [])
      }
    } catch (error) {
      console.error('Error loading client data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleExport = async (format: 'json' | 'csv', clientSessionId?: string) => {
    try {
      const url = clientSessionId
        ? `/api/galleries/${galleryId}/export-selections?format=${format}&clientSessionId=${clientSessionId}`
        : `/api/galleries/${galleryId}/export-selections?format=${format}`

      const response = await fetch(url)
      if (!response.ok) throw new Error('Export failed')

      const blob = await response.blob()
      const downloadUrl = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = downloadUrl
      a.download = response.headers.get('Content-Disposition')?.split('filename=')[1]?.replace(/"/g, '') || `selections.${format}`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(downloadUrl)
      document.body.removeChild(a)

      toast({
        title: 'Export successful',
        description: `Selected photos exported as ${format.toUpperCase()}`,
      })
    } catch (error) {
      toast({
        title: 'Export failed',
        description: 'Failed to export selections',
        variant: 'destructive',
      })
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  const totals = clientData.reduce(
    (acc, client) => ({
      favorites: acc.favorites + client.favorites.length,
      selections: acc.selections + client.selections.length,
      submitted: acc.submitted + client.submittedSelections.length,
    }),
    { favorites: 0, selections: 0, submitted: 0 }
  )

  return (
    <div className="space-y-6">
      {/* Header with stats */}
      <div className="bg-white rounded-lg border p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-2xl font-bold mb-2">Client Activity</h2>
            <p className="text-gray-600">View client favorites and selections</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => handleExport('csv')}
              className="flex items-center gap-2"
            >
              <FileText className="h-4 w-4" />
              Export CSV
            </Button>
            <Button
              variant="outline"
              onClick={() => handleExport('json')}
              className="flex items-center gap-2"
            >
              <FileText className="h-4 w-4" />
              Export JSON
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-red-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <Heart className="h-5 w-5 text-red-500" />
              <span className="text-sm font-medium text-gray-600">Favorites</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{totals.favorites}</p>
          </div>
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle2 className="h-5 w-5 text-blue-500" />
              <span className="text-sm font-medium text-gray-600">Selections</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{totals.selections}</p>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              <span className="text-sm font-medium text-gray-600">Submitted</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{totals.submitted}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b">
        <nav className="flex gap-4">
          <button
            onClick={() => setActiveTab('submitted')}
            className={`pb-3 px-1 border-b-2 font-medium transition-colors ${
              activeTab === 'submitted'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Submitted Selections ({totals.submitted})
          </button>
          <button
            onClick={() => setActiveTab('selections')}
            className={`pb-3 px-1 border-b-2 font-medium transition-colors ${
              activeTab === 'selections'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            All Selections ({totals.selections})
          </button>
          <button
            onClick={() => setActiveTab('favorites')}
            className={`pb-3 px-1 border-b-2 font-medium transition-colors ${
              activeTab === 'favorites'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Favorites ({totals.favorites})
          </button>
        </nav>
      </div>

      {/* Client list */}
      <div className="space-y-4">
        {clientData.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border">
            <p className="text-gray-500">No client activity yet</p>
          </div>
        ) : (
          clientData.map((client) => {
            const displayData =
              activeTab === 'submitted'
                ? client.submittedSelections
                : activeTab === 'selections'
                ? client.selections
                : client.favorites

            if (displayData.length === 0) return null

            return (
              <div key={client.clientSessionId} className="bg-white rounded-lg border p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">
                      Client Session
                    </h3>
                    <p className="text-sm text-gray-500 font-mono">
                      {client.clientSessionId.substring(0, 20)}...
                    </p>
                    {client.submittedAt && (
                      <div className="flex items-center gap-2 mt-2 text-sm text-green-600">
                        <Calendar className="h-4 w-4" />
                        <span>Submitted {new Date(client.submittedAt).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleExport('csv', client.clientSessionId)}
                    >
                      <FileText className="h-4 w-4 mr-1" />
                      CSV
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleExport('json', client.clientSessionId)}
                    >
                      <FileText className="h-4 w-4 mr-1" />
                      JSON
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  {displayData.map((item) => {
                    const photo = item.photo || item
                    const photoId = item.photoId || item.id || photo.id
                    const thumbnailUrl = photo?.thumbnailUrl || photo.thumbnailUrl
                    
                    return (
                      <div
                        key={photoId}
                        className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden group"
                      >
                        <img
                          src={`/api/public/image?key=${thumbnailUrl}`}
                          alt=""
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                      {activeTab === 'favorites' && (
                        <div className="absolute top-2 left-2">
                          <Heart className="h-4 w-4 text-red-500 fill-current" />
                        </div>
                      )}
                      {activeTab === 'selections' && (
                        <div className="absolute top-2 right-2">
                          <CheckCircle2 className="h-4 w-4 text-blue-500 fill-current" />
                        </div>
                      )}
                      </div>
                    )
                  })}
                </div>

                <div className="mt-4 pt-4 border-t text-sm text-gray-600">
                  <div className="flex gap-4">
                    <span>
                      <Heart className="h-4 w-4 inline mr-1 text-red-500" />
                      {client.favorites.length} favorites
                    </span>
                    <span>
                      <CheckCircle2 className="h-4 w-4 inline mr-1 text-blue-500" />
                      {client.selections.length} selected
                    </span>
                    {client.submittedSelections.length > 0 && (
                      <span className="text-green-600">
                        <CheckCircle2 className="h-4 w-4 inline mr-1" />
                        {client.submittedSelections.length} submitted
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
