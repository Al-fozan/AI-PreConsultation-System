import { NextResponse } from 'next/server'
import OpenAI from 'openai'
import { db } from '@/app/db'
import { reports } from '@/app/db/schema'
import { eq } from 'drizzle-orm'

// POST - Create new report
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const {
      doctorId,
      patientName,
      nationalId,
      age,
      gender,
      chronicDiseases,
      symptoms,
    } = body

    // Validate required fields
    if (!doctorId || !patientName || !nationalId || !age || !gender || !symptoms) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    })

    const pmhText = chronicDiseases && chronicDiseases.length > 0 
      ? chronicDiseases.join(', ') 
      : 'None'

    // ============================================================
    // STEP 1: Generate English Structured Analysis (JSON)
    // ============================================================
    const systemPrompt = `You are a clinical decision support AI providing brief pre-consultation summaries for physicians. Your output MUST be valid JSON only - no markdown, no extra text.

You return a JSON object with exactly these 4 fields:
- possibleConditions: array of 3 strings (DDx in order of likelihood, each with brief reasoning)
- redFlags: string (specific warning signs, or "None identified")
- recommendedTests: array of 3-5 strings (specific tests/examinations with brief rationale)
- keyQuestions: array of 2 strings (most important clarifying questions)

Be concise, use medical terminology, be patient-specific.`

    const userPrompt = `Patient: ${age}yo ${gender} | PMH: ${pmhText}
Complaint: ${symptoms}

Respond with ONLY valid JSON in this exact format:
{
  "possibleConditions": [
    "Condition name — one sentence explaining why it fits this patient.",
    "Condition name — one sentence explaining why it fits this patient.",
    "Condition name — one sentence explaining why it fits this patient."
  ],
  "redFlags": "Write 1-2 natural sentences describing the specific warning signs in this case, OR 'None identified'",
  "recommendedTests": [
    "Test name — brief rationale",
    "Test name — brief rationale",
    "Test name — brief rationale"
  ],
  "keyQuestions": [
    "Most important clarifying question",
    "Second most important question"
  ]
}

Rules:
- Do NOT include numbers or bullet points inside the strings
- possibleConditions: each entry max 20 words, one sentence only
- Each test: max 15 words
- Each question: max 15 words
- Red flags: max 20 words, one sentence only
- Use abbreviations (HTN, DM, CHF, MI, etc.)
- NO markdown, NO extra text, JUST the JSON`

    const response = await openai.chat.completions.create({
      model: 'gpt-4-turbo',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      max_tokens: 600,
      temperature: 0.3,
      response_format: { type: 'json_object' }
    })

    const aiAnalysisEnglish = response.choices[0].message.content

    // ============================================================
    // STEP 2: Generate Arabic Version (also JSON)
    // ============================================================
    const arabicSystemPrompt = `You are an expert medical translator. Translate the JSON medical analysis to Arabic while keeping the EXACT same JSON structure and field names. Only translate the values, NOT the field names.`

    const arabicUserPrompt = `Translate this JSON to Arabic. Keep field names in English, translate only values:

${aiAnalysisEnglish}

Return ONLY the translated JSON, no extra text. Keep medical abbreviations in commonly used Arabic form.`

    const responseAr = await openai.chat.completions.create({
      model: 'gpt-4-turbo',
      messages: [
        { role: 'system', content: arabicSystemPrompt },
        { role: 'user', content: arabicUserPrompt }
      ],
      max_tokens: 800,
      temperature: 0.2,
      response_format: { type: 'json_object' }
    })

    const aiAnalysisArabic = responseAr.choices[0].message.content

    // ============================================================
    // STEP 3: Save to Database
    // ============================================================
    const newReport = await db.insert(reports).values({
      doctorId: parseInt(doctorId),
      patientName,
      nationalId,
      age: parseInt(age),
      gender,
      chronicDiseases: chronicDiseases || [],
      symptoms,
      aiAnalysis: aiAnalysisEnglish,
      aiAnalysisAr: aiAnalysisArabic,
      status: 'new',
    }).returning()

    return NextResponse.json({
      success: true,
      report: newReport[0]
    })
  } catch (error) {
    console.error('Error creating report:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create report' },
      { status: 500 }
    )
  }
}

// GET - Fetch reports (with optional doctorId filter)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const doctorId = searchParams.get('doctorId')

    let allReports

    if (doctorId) {
      allReports = await db.select().from(reports).where(eq(reports.doctorId, parseInt(doctorId)))
    } else {
      allReports = await db.select().from(reports)
    }
    
    return NextResponse.json({
      success: true,
      reports: allReports
    })
  } catch (error) {
    console.error('Error fetching reports:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch reports' },
      { status: 500 }
    )
  }
}