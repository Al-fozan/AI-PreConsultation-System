import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { db } from '@/app/db'
import { doctors } from '@/app/db/schema'
import { eq } from 'drizzle-orm'

// POST - Login with email and password
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required' },
        { status: 400 }
      )
    }

    // Find doctor by email
    const doctor = await db
      .select()
      .from(doctors)
      .where(eq(doctors.email, email))
      .limit(1)

    if (doctor.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Check password (plain text comparison for demo)
    if (password !== doctor[0].password) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Return doctor info
    return NextResponse.json({
      success: true,
      doctor: {
        id: doctor[0].id,
        name: doctor[0].name,
        nameAr: doctor[0].nameAr,
        email: doctor[0].email,
        specialty: doctor[0].specialty,
      }
    })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { success: false, error: 'Login failed' },
      { status: 500 }
    )
  }
}