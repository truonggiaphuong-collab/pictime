import { NextRequest, NextResponse } from 'next/server'
import { requirePhotographer } from '@/lib/middleware'
import { prisma } from '@/lib/db'
import { generateSignedUrl } from '@/lib/storage'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const payload = await requirePhotographer(request)
    
    if (payload instanceof NextResponse) {
      return payload
    }

    const format = request.nextUrl.searchParams.get('format') || 'json'
    const clientSessionId = request.nextUrl.searchParams.get('clientSessionId')

    const gallery = await prisma.gallery.findFirst({
      where: {
        id: params.id,
        photographerId: payload.userId,
      },
    })

    if (!gallery) {
      return NextResponse.json(
        { error: 'Gallery not found' },
        { status: 404 }
      )
    }

    // Get selections
    const whereClause: any = {
      galleryId: params.id,
    }

    if (clientSessionId) {
      whereClause.clientSessionId = clientSessionId
    }

    const selections = await prisma.selection.findMany({
      where: whereClause,
      include: {
        photo: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    })

    if (selections.length === 0) {
      return NextResponse.json(
        { error: 'No selections found' },
        { status: 404 }
      )
    }

    // Generate signed URLs for photos
    const selectionsWithUrls = await Promise.all(
      selections.map(async (sel) => {
        const [thumbnailUrl, previewUrl, fileUrl] = await Promise.all([
          generateSignedUrl(sel.photo.thumbnailUrl, 3600),
          generateSignedUrl(sel.photo.previewUrl, 3600),
          generateSignedUrl(sel.photo.fileUrl, 3600),
        ])

        return {
          photoId: sel.photo.id,
          thumbnailUrl,
          previewUrl,
          fileUrl,
          width: sel.photo.width,
          height: sel.photo.height,
          fileSize: sel.photo.fileSize,
          selectedAt: sel.createdAt,
          submittedAt: sel.submittedAt,
          clientSessionId: sel.clientSessionId,
        }
      })
    )

    if (format === 'csv') {
      // Generate CSV
      const headers = [
        'Photo ID',
        'Thumbnail URL',
        'Preview URL',
        'File URL',
        'Width',
        'Height',
        'File Size (bytes)',
        'Selected At',
        'Submitted At',
        'Client Session ID',
      ]

      const rows = selectionsWithUrls.map((sel) => [
        sel.photoId,
        sel.thumbnailUrl,
        sel.previewUrl,
        sel.fileUrl,
        sel.width.toString(),
        sel.height.toString(),
        sel.fileSize.toString(),
        sel.selectedAt.toISOString(),
        sel.submittedAt?.toISOString() || '',
        sel.clientSessionId,
      ])

      const csvContent = [
        headers.join(','),
        ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
      ].join('\n')

      return new NextResponse(csvContent, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="${gallery.slug}-selections.csv"`,
        },
      })
    } else {
      // Return JSON
      return NextResponse.json({
        gallery: {
          id: gallery.id,
          title: gallery.title,
          slug: gallery.slug,
        },
        exportedAt: new Date().toISOString(),
        totalSelections: selectionsWithUrls.length,
        selections: selectionsWithUrls,
      })
    }
  } catch (error) {
    console.error('Export selections error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
