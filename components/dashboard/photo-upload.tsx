'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { useToast } from '@/hooks/use-toast'
import { Button } from '@/components/ui/button'
import { Upload, X } from 'lucide-react'

interface PhotoUploadProps {
  galleryId: string
}

export default function PhotoUpload({ galleryId }: PhotoUploadProps) {
  const { toast } = useToast()
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({})

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      setUploading(true)

      for (const file of acceptedFiles) {
        try {
          const formData = new FormData()
          formData.append('file', file)
          formData.append('galleryId', galleryId)

          const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData,
          })

          if (!response.ok) {
            throw new Error(`Failed to upload ${file.name}`)
          }

          setUploadProgress((prev) => ({
            ...prev,
            [file.name]: 100,
          }))
        } catch (error: any) {
          toast({
            title: 'Upload failed',
            description: error.message || `Failed to upload ${file.name}`,
            variant: 'destructive',
          })
        }
      }

      setUploading(false)
      setUploadProgress({})
      toast({
        title: 'Success',
        description: 'Photos uploaded successfully',
      })
      
      // Refresh the page to show new photos
      window.location.reload()
    },
    [galleryId, toast]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp'],
    },
    multiple: true,
  })

  return (
    <div
      {...getRootProps()}
      className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
        isDragActive
          ? 'border-primary bg-primary/5'
          : 'border-gray-300 hover:border-gray-400'
      }`}
    >
      <input {...getInputProps()} />
      <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
      <p className="text-lg font-medium mb-2">
        {isDragActive
          ? 'Drop photos here'
          : 'Drag & drop photos here, or click to select'}
      </p>
      <p className="text-sm text-gray-500">
        Supports JPEG, PNG, and WebP formats
      </p>
      {uploading && (
        <div className="mt-4">
          <p className="text-sm text-gray-600">Uploading...</p>
        </div>
      )}
    </div>
  )
}
