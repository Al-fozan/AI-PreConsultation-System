import { NextResponse } from 'next/server'
import { db } from '@/app/db'
import { reports } from '@/app/db/schema'
import { eq } from 'drizzle-orm'

// GET - Fetch single report
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params  // ← ADD AWAIT HERE
    const reportId = parseInt(id)

    const report = await db.select().from(reports).where(eq(reports.id, reportId))

    if (report.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Report not found' },
        { status: 404 }
      )
    }

    // Convert dates to strings
    const reportData = {
      ...report[0],
      createdAt: report[0].createdAt ? report[0].createdAt.toISOString() : null,
    }

    return NextResponse.json({
      success: true,
      report: reportData
    })
  } catch (error) {
    console.error('Error fetching report:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch report' },
      { status: 500 }
    )
  }
}

// PATCH - Update report status
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params  // ← ADD AWAIT HERE
    const reportId = parseInt(id)
    const body = await request.json()
    const { status } = body

    if (!status) {
      return NextResponse.json(
        { success: false, error: 'Status is required' },
        { status: 400 }
      )
    }

    const updatedReport = await db
      .update(reports)
      .set({ status })
      .where(eq(reports.id, reportId))
      .returning()

    // Convert dates to strings
    const reportData = {
      ...updatedReport[0],
      createdAt: updatedReport[0].createdAt ? updatedReport[0].createdAt.toISOString() : null,
    }

    return NextResponse.json({
      success: true,
      report: reportData
    })
  } catch (error) {
    console.error('Error updating report:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update report' },
      { status: 500 }
    )
  }
}