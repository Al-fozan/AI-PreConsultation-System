import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { db } from '@/app/db'
import { doctors } from '@/app/db/schema'
import { eq } from 'drizzle-orm'

// GET - Fetch all doctors
export async function GET() {
  try {
    const allDoctors = await db.select().from(doctors)
    
    return NextResponse.json({
      success: true,
      doctors: allDoctors
    })
  } catch (error) {
    console.error('Error fetching doctors:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch doctors' },
      { status: 500 }
    )
  }
}

// POST - Add new doctor
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, nameAr, email, specialty, specialtyAr, password, userId } = body

    // Validate required fields
    if (!name || !nameAr || !email || !specialty || !specialtyAr || !password) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

  // Insert doctor into database
  const newDoctor = await db.insert(doctors).values({
    userId: userId || 999,
    name,
    nameAr,
    specialty,
    specialtyAr,
    email,
    password: password,
  }).returning()

    return NextResponse.json({
      success: true,
      doctor: newDoctor[0]
    })
  } catch (error) {
    console.error('Error adding doctor:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to add doctor' },
      { status: 500 }
    )
  }
}

// DELETE - Remove doctor
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Doctor ID required' },
        { status: 400 }
      )
    }

    await db.delete(doctors).where(eq(doctors.id, parseInt(id)))

    return NextResponse.json({
      success: true,
      message: 'Doctor deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting doctor:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete doctor' },
      { status: 500 }
    )
  }
}

// PUT - Update doctor
export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { id, name, nameAr, email, specialty, specialtyAr, password } = body

    // Validate required fields
    if (!id || !name || !nameAr || !email || !specialty || !specialtyAr) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Prepare update data
    const updateData: any = {
      name,
      nameAr,
      email,
      specialty,
      specialtyAr,
      updatedAt: new Date(),
    }

    // Only update password if provided
    if (password && password.trim() !== '') {
      updateData.password = password
    }

    // Update doctor in database
    const updatedDoctor = await db
      .update(doctors)
      .set(updateData)
      .where(eq(doctors.id, id))
      .returning()

    return NextResponse.json({
      success: true,
      doctor: updatedDoctor[0]
    })
  } catch (error) {
    console.error('Error updating doctor:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update doctor' },
      { status: 500 }
    )
  }
}