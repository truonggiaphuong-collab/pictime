import { NextRequest, NextResponse } from 'next/server'
import { requirePhotographer } from '@/lib/middleware'
import { prisma } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const payload = await requirePhotographer(request)
    
    if (payload instanceof NextResponse) {
      return payload
    }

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

    // Get all unique client sessions
    const clientSessions = await prisma.selection.findMany({
      where: { galleryId: params.id },
      select: { clientSessionId: true },
      distinct: ['clientSessionId'],
    })

    // Get favorites and selections grouped by client session
    const favorites = await prisma.favorite.findMany({
      where: { galleryId: params.id },
      include: {
        photo: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    const selections = await prisma.selection.findMany({
      where: { galleryId: params.id },
      include: {
        photo: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    // Group by client session
    const favoritesBySession = favorites.reduce((acc, fav) => {
      if (!acc[fav.clientSessionId]) {
        acc[fav.clientSessionId] = []
      }
      acc[fav.clientSessionId].push(fav)
      return acc
    }, {} as Record<string, typeof favorites>)

    const selectionsBySession = selections.reduce((acc, sel) => {
      if (!acc[sel.clientSessionId]) {
        acc[sel.clientSessionId] = []
      }
      acc[sel.clientSessionId].push(sel)
      return acc
    }, {} as Record<string, typeof selections>)

    // Get submitted selections
    const submittedSelections = await prisma.selection.findMany({
      where: {
        galleryId: params.id,
        submittedAt: { not: null },
      },
      include: {
        photo: true,
      },
      orderBy: {
        submittedAt: 'desc',
      },
    })

    const submittedBySession = submittedSelections.reduce((acc, sel) => {
      if (!acc[sel.clientSessionId]) {
        acc[sel.clientSessionId] = {
          selections: [],
          submittedAt: sel.submittedAt,
        }
      }
      acc[sel.clientSessionId].selections.push(sel)
      return acc
    }, {} as Record<string, { selections: typeof submittedSelections; submittedAt: Date | null }>)

    return NextResponse.json({
      clientSessions: clientSessions.map((cs) => ({
        clientSessionId: cs.clientSessionId,
        favorites: favoritesBySession[cs.clientSessionId] || [],
        selections: selectionsBySession[cs.clientSessionId] || [],
        submittedSelections: submittedBySession[cs.clientSessionId]?.selections || [],
        submittedAt: submittedBySession[cs.clientSessionId]?.submittedAt || null,
      })),
      totals: {
        favorites: favorites.length,
        selections: selections.length,
        submittedSelections: submittedSelections.length,
        uniqueClients: clientSessions.length,
      },
    })
  } catch (error) {
    console.error('Get client data error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
