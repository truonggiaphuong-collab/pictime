import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const submitSchema = z.object({
  galleryId: z.string(),
  clientSessionId: z.string(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { galleryId, clientSessionId } = submitSchema.parse(body)

    // Get all selections for this client session
    const selections = await prisma.selection.findMany({
      where: {
        galleryId,
        clientSessionId,
        submittedAt: null, // Only update unsubmitted selections
      },
    })

    if (selections.length === 0) {
      return NextResponse.json(
        { error: 'No selections to submit' },
        { status: 400 }
      )
    }

    // Mark all selections as submitted
    await prisma.selection.updateMany({
      where: {
        galleryId,
        clientSessionId,
        submittedAt: null,
      },
      data: {
        submittedAt: new Date(),
      },
    })

    return NextResponse.json({
      message: 'Selection submitted successfully',
      count: selections.length,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Submit selection error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const galleryId = request.nextUrl.searchParams.get('galleryId')
    const clientSessionId = request.nextUrl.searchParams.get('clientSessionId')

    if (!galleryId || !clientSessionId) {
      return NextResponse.json(
        { error: 'Missing galleryId or clientSessionId' },
        { status: 400 }
      )
    }

    // Check if selections have been submitted
    const submittedSelections = await prisma.selection.findFirst({
      where: {
        galleryId,
        clientSessionId,
        submittedAt: { not: null },
      },
      orderBy: {
        submittedAt: 'desc',
      },
    })

    return NextResponse.json({
      submitted: submittedSelections !== null,
      submittedAt: submittedSelections?.submittedAt || null,
    })
  } catch (error) {
    console.error('Get submission status error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
