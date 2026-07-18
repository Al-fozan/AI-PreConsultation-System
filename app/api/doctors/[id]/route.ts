import { NextResponse } from 'next/server'
import { db } from '@/app/db'
import { doctors } from '@/app/db/schema'
import { eq } from 'drizzle-orm'

// GET - Fetch single doctor by ID
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params  // ← Await params first!
    const doctorId = parseInt(id)

    const doctor = await db
      .select()
      .from(doctors)
      .where(eq(doctors.id, doctorId))
      .limit(1)

    if (doctor.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Doctor not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      doctor: doctor[0]
    })
  } catch (error) {
    console.error('Error fetching doctor:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch doctor' },
      { status: 500 }
    )
  }
}