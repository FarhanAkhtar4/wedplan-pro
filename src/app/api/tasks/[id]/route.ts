/**
 * WEDPLAN PRO - Single Task API
 * PUT /api/tasks/[id] - Update task
 * DELETE /api/tasks/[id] - Delete task
 */

import { NextRequest, NextResponse } from 'next/server'
import { getUserFromRequest } from '@/lib/auth'
import { db } from '@/lib/db'

// PUT - Update task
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
    const { title, description, deadline, status, priority } = body

    // Check if task exists and belongs to user
    const existingTask = await db.task.findFirst({
      where: { id, userId: user.id }
    })

    if (!existingTask) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      )
    }

    const task = await db.task.update({
      where: { id },
      data: {
        title: title ?? existingTask.title,
        description: description ?? existingTask.description,
        deadline: deadline ? new Date(deadline) : existingTask.deadline,
        status: status ?? existingTask.status,
        priority: priority ?? existingTask.priority
      }
    })

    return NextResponse.json({
      message: 'Task updated successfully',
      task
    })

  } catch (error) {
    console.error('Update task error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE - Delete task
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

    // Check if task exists and belongs to user
    const existingTask = await db.task.findFirst({
      where: { id, userId: user.id }
    })

    if (!existingTask) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      )
    }

    await db.task.delete({
      where: { id }
    })

    return NextResponse.json({
      message: 'Task deleted successfully'
    })

  } catch (error) {
    console.error('Delete task error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
