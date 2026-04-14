/**
 * WEDPLAN PRO - Weddings API
 * GET /api/weddings - Get all weddings for authenticated user
 * POST /api/weddings - Create new wedding
 */

import { NextRequest, NextResponse } from 'next/server'
import { getUserFromRequest } from '@/lib/auth'
import { db } from '@/lib/db'

// GET - Fetch all weddings for the authenticated user
export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request)
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const weddings = await db.wedding.findMany({
      where: { userId: user.id },
      include: {
        clients: true,
        tasks: true,
        _count: {
          select: { clients: true, tasks: true }
        }
      },
      orderBy: { weddingDate: 'asc' }
    })

    return NextResponse.json({ weddings })

  } catch (error) {
    console.error('Fetch weddings error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST - Create a new wedding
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
    const { title, brideName, groomName, weddingDate, location, guestCount, budget, notes } = body

    // Validate required fields
    if (!title || !brideName || !groomName || !weddingDate) {
      return NextResponse.json(
        { error: 'Title, bride name, groom name, and wedding date are required' },
        { status: 400 }
      )
    }

    const wedding = await db.wedding.create({
      data: {
        title,
        brideName,
        groomName,
        weddingDate: new Date(weddingDate),
        location: location || null,
        guestCount: guestCount || 0,
        budget: budget || 0,
        notes: notes || null,
        userId: user.id
      },
      include: {
        clients: true,
        tasks: true
      }
    })

    return NextResponse.json({
      message: 'Wedding created successfully',
      wedding
    }, { status: 201 })

  } catch (error) {
    console.error('Create wedding error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
