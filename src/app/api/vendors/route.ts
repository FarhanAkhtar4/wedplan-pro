/**
 * WEDPLAN PRO - Vendors API
 * GET /api/vendors - Get all vendors for authenticated user
 * POST /api/vendors - Create new vendor
 */

import { NextRequest, NextResponse } from 'next/server'
import { getUserFromRequest } from '@/lib/auth'
import { db } from '@/lib/db'

// GET - Fetch all vendors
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
    const category = searchParams.get('category')

    const where: { userId: string; category?: string } = { userId: user.id }
    
    if (category) {
      where.category = category
    }

    const vendors = await db.vendor.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ vendors })

  } catch (error) {
    console.error('Fetch vendors error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST - Create new vendor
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
    const { name, category, email, phone, website, notes, rating } = body

    // Validate required fields
    if (!name || !category) {
      return NextResponse.json(
        { error: 'Vendor name and category are required' },
        { status: 400 }
      )
    }

    // Validate category
    const validCategories = ['photographer', 'caterer', 'decorator', 'venue', 'makeup', 'other']
    if (!validCategories.includes(category)) {
      return NextResponse.json(
        { error: 'Invalid vendor category' },
        { status: 400 }
      )
    }

    const vendor = await db.vendor.create({
      data: {
        name,
        category,
        email: email || null,
        phone: phone || null,
        website: website || null,
        notes: notes || null,
        rating: rating || 0,
        userId: user.id
      }
    })

    return NextResponse.json({
      message: 'Vendor created successfully',
      vendor
    }, { status: 201 })

  } catch (error) {
    console.error('Create vendor error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
