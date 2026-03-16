import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from './auth'

export async function requireAuth(request: NextRequest) {
  const token = request.cookies.get('auth-token')?.value

  if (!token) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    )
  }

  const payload = verifyToken(token)
  if (!payload) {
    return NextResponse.json(
      { error: 'Invalid token' },
      { status: 401 }
    )
  }

  return payload
}

export async function requirePhotographer(request: NextRequest) {
  const payload = await requireAuth(request)
  
  if (payload instanceof NextResponse) {
    return payload
  }

  if (payload.role !== 'PHOTOGRAPHER') {
    return NextResponse.json(
      { error: 'Forbidden - Photographer access required' },
      { status: 403 }
    )
  }

  return payload
}
