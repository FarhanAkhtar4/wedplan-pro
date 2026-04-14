/**
 * WEDPLAN PRO - Admin Stats API
 * GET /api/admin/stats - Get platform statistics
 */

import { NextRequest, NextResponse } from 'next/server'
import { getUserFromRequest } from '@/lib/auth'
import { db } from '@/lib/db'

// GET - Fetch admin statistics
export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request)
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Check if user is admin
    if (user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      )
    }

    // Get counts
    const [
      totalUsers,
      totalWeddings,
      totalVendors,
      totalClients,
      totalTasks,
      upcomingWeddings,
      pendingTasks
    ] = await Promise.all([
      db.user.count(),
      db.wedding.count(),
      db.vendor.count(),
      db.client.count(),
      db.task.count(),
      db.wedding.count({
        where: {
          weddingDate: {
            gte: new Date()
          }
        }
      }),
      db.task.count({
        where: { status: 'pending' }
      })
    ])

    return NextResponse.json({
      stats: {
        totalUsers,
        totalWeddings,
        totalVendors,
        totalClients,
        totalTasks,
        upcomingWeddings,
        pendingTasks
      }
    })

  } catch (error) {
    console.error('Fetch admin stats error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
