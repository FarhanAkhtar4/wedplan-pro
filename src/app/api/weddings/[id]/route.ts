/**
 * WEDPLAN PRO - Single Wedding API
 * GET /api/weddings/[id] - Get single wedding
 * PUT /api/weddings/[id] - Update wedding
 * DELETE /api/weddings/[id] - Delete wedding
 */

import { NextRequest, NextResponse } from 'next/server'
import { getUserFromRequest } from '@/lib/auth'
import { db } from '@/lib/db'

// GET - Fetch single wedding by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUserFromRequest(request)
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { id } = await params

    const wedding = await db.wedding.findFirst({
      where: { id, userId: user.id },
      include: {
        clients: true,
        tasks: {
          orderBy: { deadline: 'asc' }
        }
      }
    })

    if (!wedding) {
      return NextResponse.json(
        { error: 'Wedding not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ wedding })

  } catch (error) {
    console.error('Fetch wedding error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT - Update wedding
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUserFromRequest(request)
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { id } = await params
    const body = await request.json()
    const { title, brideName, groomName, weddingDate, location, guestCount, budget, notes, status } = body

    // Check if wedding exists and belongs to user
    const existingWedding = await db.wedding.findFirst({
      where: { id, userId: user.id }
    })

    if (!existingWedding) {
      return NextResponse.json(
        { error: 'Wedding not found' },
        { status: 404 }
      )
    }

    const wedding = await db.wedding.update({
      where: { id },
      data: {
        title: title ?? existingWedding.title,
        brideName: brideName ?? existingWedding.brideName,
        groomName: groomName ?? existingWedding.groomName,
        weddingDate: weddingDate ? new Date(weddingDate) : existingWedding.weddingDate,
        location: location ?? existingWedding.location,
        guestCount: guestCount ?? existingWedding.guestCount,
        budget: budget ?? existingWedding.budget,
        notes: notes ?? existingWedding.notes,
        status: status ?? existingWedding.status
      }
    })

    return NextResponse.json({
      message: 'Wedding updated successfully',
      wedding
    })

  } catch (error) {
    console.error('Update wedding error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE - Delete wedding
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUserFromRequest(request)
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { id } = await params

    // Check if wedding exists and belongs to user
    const existingWedding = await db.wedding.findFirst({
      where: { id, userId: user.id }
    })

    if (!existingWedding) {
      return NextResponse.json(
        { error: 'Wedding not found' },
        { status: 404 }
      )
    }

    await db.wedding.delete({
      where: { id }
    })

    return NextResponse.json({
      message: 'Wedding deleted successfully'
    })

  } catch (error) {
    console.error('Delete wedding error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
