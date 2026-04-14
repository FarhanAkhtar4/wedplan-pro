/**
 * WEDPLAN PRO - Authentication Utilities
 * JWT-based authentication with password hashing
 */

import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { db } from './db'
import { NextRequest } from 'next/server'

const JWT_SECRET = process.env.JWT_SECRET || 'wedplan-pro-secret-key-change-in-production'
const SALT_ROUNDS = 10

// User type without password
export type SafeUser = {
  id: string
  email: string
  name: string
  role: string
  avatar: string | null
  createdAt: Date
  updatedAt: Date
}

// Hash password
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS)
}

// Verify password
export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword)
}

// Generate JWT token
export function generateToken(userId: string): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' })
}

// Verify JWT token
export function verifyToken(token: string): { userId: string } | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string }
    return decoded
  } catch {
    return null
  }
}

// Get user from request (authorization header)
export async function getUserFromRequest(req: NextRequest): Promise<SafeUser | null> {
  const authHeader = req.headers.get('authorization')
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null
  }
  
  const token = authHeader.substring(7)
  const decoded = verifyToken(token)
  
  if (!decoded) {
    return null
  }
  
  const user = await db.user.findUnique({
    where: { id: decoded.userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      avatar: true,
      createdAt: true,
      updatedAt: true,
      password: false
    }
  })
  
  return user
}

// Create user
export async function createUser(email: string, name: string, password: string, role: string = 'planner'): Promise<SafeUser> {
  const hashedPassword = await hashPassword(password)
  
  const user = await db.user.create({
    data: {
      email,
      name,
      password: hashedPassword,
      role
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      avatar: true,
      createdAt: true,
      updatedAt: true
    }
  })
  
  return user
}

// Login user
export async function loginUser(email: string, password: string): Promise<{ user: SafeUser; token: string } | null> {
  const user = await db.user.findUnique({
    where: { email }
  })
  
  if (!user) {
    return null
  }
  
  const isValid = await verifyPassword(password, user.password)
  
  if (!isValid) {
    return null
  }
  
  const token = generateToken(user.id)
  
  const { password: _, ...safeUser } = user
  
  return { user: safeUser, token }
}
