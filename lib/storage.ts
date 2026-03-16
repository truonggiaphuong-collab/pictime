import AWS from 'aws-sdk'
import sharp from 'sharp'
import fs from 'fs/promises'
import path from 'path'

// Check if S3 is configured
const USE_S3 = process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY && process.env.AWS_S3_BUCKET
const UPLOAD_DIR = path.join(process.cwd(), 'uploads')

// Initialize S3 only if configured
let s3: AWS.S3 | null = null
if (USE_S3) {
  s3 = new AWS.S3({
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    region: process.env.AWS_REGION || 'us-east-1',
    endpoint: process.env.AWS_S3_ENDPOINT || undefined,
    s3ForcePathStyle: process.env.AWS_S3_ENDPOINT ? true : false,
  })
}

const BUCKET_NAME = process.env.AWS_S3_BUCKET || 'pictime'

// Ensure upload directory exists
async function ensureUploadDir() {
  try {
    await fs.mkdir(UPLOAD_DIR, { recursive: true })
    await fs.mkdir(path.join(UPLOAD_DIR, 'photos'), { recursive: true })
    await fs.mkdir(path.join(UPLOAD_DIR, 'thumbnails'), { recursive: true })
    await fs.mkdir(path.join(UPLOAD_DIR, 'previews'), { recursive: true })
  } catch (error) {
    // Directory might already exist, that's fine
  }
}

export interface UploadResult {
  fileUrl: string
  thumbnailUrl: string
  previewUrl: string
  width: number
  height: number
  fileSize: number
}

async function uploadToS3(
  key: string,
  buffer: Buffer,
  contentType: string
): Promise<string> {
  if (!s3) throw new Error('S3 not configured')
  
  const params = {
    Bucket: BUCKET_NAME,
    Key: key,
    Body: buffer,
    ContentType: contentType,
    ACL: 'private' as const,
  }

  await s3.putObject(params).promise()
  
  if (process.env.AWS_S3_ENDPOINT) {
    return `${process.env.AWS_S3_ENDPOINT}/${BUCKET_NAME}/${key}`
  }
  return `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION || 'us-east-1'}.amazonaws.com/${key}`
}

async function uploadToLocal(
  key: string,
  buffer: Buffer,
  subdir: string = 'photos'
): Promise<string> {
  await ensureUploadDir()
  const filePath = path.join(UPLOAD_DIR, subdir, key)
  await fs.writeFile(filePath, buffer)
  return `/uploads/${subdir}/${key}`
}

export async function generateSignedUrl(key: string, expiresIn: number = 3600): Promise<string> {
  if (USE_S3 && s3) {
    const params = {
      Bucket: BUCKET_NAME,
      Key: key,
      Expires: expiresIn,
    }
    return s3.getSignedUrlPromise('getObject', params)
  }
  
  // For local storage, return the public URL
  // Extract subdir from key if it contains path separators
  if (key.includes('thumb')) {
    return `/uploads/thumbnails/${key}`
  } else if (key.includes('preview')) {
    return `/uploads/previews/${key}`
  }
  return `/uploads/photos/${key}`
}

export async function processImage(file: Buffer): Promise<UploadResult> {
  const image = sharp(file)
  const metadata = await image.metadata()
  
  const width = metadata.width || 0
  const height = metadata.height || 0
  const fileSize = file.length

  // Generate unique key
  const timestamp = Date.now()
  const randomId = Math.random().toString(36).substring(2, 15)
  const baseKey = `${timestamp}-${randomId}`

  // Original image
  const originalKey = `${baseKey}-original.jpg`
  const originalBuffer = await image
    .jpeg({ quality: 90 })
    .toBuffer()
  
  // Thumbnail (300px width)
  const thumbnailKey = `${baseKey}-thumb.jpg`
  const thumbnailBuffer = await image
    .resize(300, 300, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 80 })
    .toBuffer()
  
  // Preview (1200px width)
  const previewKey = `${baseKey}-preview.jpg`
  const previewBuffer = await image
    .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 85 })
    .toBuffer()

  let fileUrl: string
  let thumbnailUrl: string
  let previewUrl: string

  if (USE_S3) {
    fileUrl = await uploadToS3(originalKey, originalBuffer, 'image/jpeg')
    thumbnailUrl = await uploadToS3(thumbnailKey, thumbnailBuffer, 'image/jpeg')
    previewUrl = await uploadToS3(previewKey, previewBuffer, 'image/jpeg')
  } else {
    // Local storage
    fileUrl = await uploadToLocal(originalKey, originalBuffer, 'photos')
    thumbnailUrl = await uploadToLocal(thumbnailKey, thumbnailBuffer, 'thumbnails')
    previewUrl = await uploadToLocal(previewKey, previewBuffer, 'previews')
  }

  return {
    fileUrl: USE_S3 ? originalKey : originalKey, // Store key/path
    thumbnailUrl: USE_S3 ? thumbnailKey : thumbnailKey,
    previewUrl: USE_S3 ? previewKey : previewKey,
    width,
    height,
    fileSize,
  }
}

export function getS3KeyFromUrl(url: string): string {
  if (url.includes('.amazonaws.com/')) {
    return url.split('.amazonaws.com/')[1]
  }
  if (process.env.AWS_S3_ENDPOINT && url.includes(process.env.AWS_S3_ENDPOINT)) {
    return url.split(`${process.env.AWS_S3_ENDPOINT}/${BUCKET_NAME}/`)[1]
  }
  // For local URLs, extract the key
  if (url.startsWith('/uploads/')) {
    return url.replace('/uploads/photos/', '').replace('/uploads/thumbnails/', '').replace('/uploads/previews/', '')
  }
  return url
}
