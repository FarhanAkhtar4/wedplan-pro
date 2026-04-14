/**
 * WEDPLAN PRO - Clients API
 * GET /api/clients - Get all clients for authenticated user
 * POST /api/clients - Create new client
 */

import { NextRequest, NextResponse } from 'next/server'
import { getUserFromRequest } from '@/lib/auth'
import { db } from '@/lib/db'

// GET - Fetch all clients
export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request)
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const weddingId = searchParams.get('weddingId')

    const where: { userId: string; weddingId?: string | null } = { userId: user.id }
    
    if (weddingId) {
      where.weddingId = weddingId
    }

    const clients = await db.client.findMany({
      where,
      include: {
        wedding: {
          select: {
            id: true,
            title: true,
            brideName: true,
            groomName: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ clients })

  } catch (error) {
    console.error('Fetch clients error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST - Create new client
export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request)
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { name, email, phone, relationship, notes, weddingId } = body

    // Validate required fields
    if (!name) {
      return NextResponse.json(
        { error: 'Client name is required' },
        { status: 400 }
      )
    }

    const client = await db.client.create({
      data: {
        name,
        email: email || null,
        phone: phone || null,
        relationship: relationship || 'other',
        notes: notes || null,
        weddingId: weddingId || null,
        userId: user.id
      },
      include: {
        wedding: {
          select: {
            id: true,
            title: true
          }
        }
      }
    })

    return NextResponse.json({
      message: 'Client created successfully',
      client
    }, { status: 201 })

  } catch (error) {
    console.error('Create client error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
