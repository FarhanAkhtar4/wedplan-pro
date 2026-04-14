/**
 * WEDPLAN PRO - Tasks API
 * GET /api/tasks - Get all tasks for authenticated user
 * POST /api/tasks - Create new task
 */

import { NextRequest, NextResponse } from 'next/server'
import { getUserFromRequest } from '@/lib/auth'
import { db } from '@/lib/db'

// GET - Fetch all tasks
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
    const status = searchParams.get('status')

    const where: { 
      userId: string
      weddingId?: string | null
      status?: string 
    } = { userId: user.id }
    
    if (weddingId) {
      where.weddingId = weddingId
    }
    
    if (status) {
      where.status = status
    }

    const tasks = await db.task.findMany({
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
      orderBy: { deadline: 'asc' }
    })

    return NextResponse.json({ tasks })

  } catch (error) {
    console.error('Fetch tasks error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST - Create new task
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
    const { title, description, deadline, status, priority, weddingId } = body

    // Validate required fields
    if (!title) {
      return NextResponse.json(
        { error: 'Task title is required' },
        { status: 400 }
      )
    }

    const task = await db.task.create({
      data: {
        title,
        description: description || null,
        deadline: deadline ? new Date(deadline) : null,
        status: status || 'pending',
        priority: priority || 'medium',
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
      message: 'Task created successfully',
      task
    }, { status: 201 })

  } catch (error) {
    console.error('Create task error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
