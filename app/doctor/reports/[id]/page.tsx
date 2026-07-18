'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useLanguage } from '@/lib/language-context'
import { translations, translateDisease } from '@/lib/translations'
import { LanguageToggle } from '@/components/ui/language-toggle'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

// Type for Report
type Report = {
  id: number
  doctorId: number
  patientName: string
  nationalId: string
  age: number
  gender: string
  chronicDiseases: string[]
  symptoms: string
  aiAnalysis: string | null
  aiAnalysisAr: string | null
  status: string
  createdAt: string | null
}

export default function ReportDetailPage() {
  const router = useRouter()
  const params = useParams()
  const { t, language } = useLanguage()

  const reportId = params.id as string

  
  const [report, setReport] = useState<Report | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updating, setUpdating] = useState(false)
  const [doctorName, setDoctorName] = useState('')

  // Load doctor name from localStorage
  useEffect(() => {
    const storedDoctorName = localStorage.getItem('doctorName')
    if (storedDoctorName) {
      setDoctorName(storedDoctorName)
    }
  }, [])

  // Fetch report when component mounts
  useEffect(() => {
    if (reportId) {
      fetchReport()
    }
  }, [reportId])

  async function fetchReport() {
    try {
      setLoading(true)
      setError('')
      const response = await fetch(`/api/reports/${reportId}`)
      const data = await response.json()

      if (data.success) {
        setReport(data.report)
      } else {
        setError(data.error || 'Report not found')
      }
    } catch (error) {
      console.error('Error fetching report:', error)
      setError('Error loading report')
    } finally {
      setLoading(false)
    }
  }

  async function updateReportStatus(newStatus: string) {
    try {
      setUpdating(true)
      const response = await fetch(`/api/reports/${reportId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      })

      const data = await response.json()

      if (data.success) {
        setReport(data.report)
      } else {
        alert('Failed to update status')
      }
    } catch (error) {
      console.error('Error updating status:', error)
      alert('Error updating status')
    } finally {
      setUpdating(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500">
          {language === 'en' ? 'Loading report...' : 'جاري تحميل التقرير...'}
        </p>
      </div>
    )
  }

  if (error || !report) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'Report not found'}</p>
          <Button onClick={() => router.push('/doctor/dashboard')}>
            {language === 'en' ? 'Back to Dashboard' : 'العودة إلى لوحة التحكم'}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* HEADER */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <Button 
                variant="outline" 
                onClick={() => router.push('/doctor/dashboard')}
              >
                 {language === 'en' ? 'Back' : 'رجوع'}
              </Button>
            </div>

            <div className="flex gap-3">
              <LanguageToggle />
              <Button 
                variant="outline"
                onClick={() => router.push('/doctor')}
              >
                {t(translations.doctorDashboard.logout)}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* PATIENT INFORMATION */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>{language === 'en' ? 'Patient Information' : 'معلومات المريض'}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">{language === 'en' ? 'Name' : 'الاسم'}</p>
                <p className="font-semibold">{report.patientName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">{language === 'en' ? 'National ID' : 'رقم الهوية'}</p>
                <p className="font-semibold">{report.nationalId}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">{language === 'en' ? 'Age' : 'العمر'}</p>
                <p className="font-semibold">{report.age} {language === 'en' ? 'years' : 'سنة'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">{language === 'en' ? 'Gender' : 'الجنس'}</p>
                <p className="font-semibold">
                  {report.gender === 'male' 
                    ? (language === 'en' ? 'Male' : 'ذكر')
                    : (language === 'en' ? 'Female' : 'أنثى')
                  }
                </p>
              </div>
              <div className="md:col-span-2">
                <p className="text-sm text-gray-600 mb-1">{language === 'en' ? 'Submitted On' : 'تاريخ التقديم'}</p>
                <p className="font-semibold">
                  {report.createdAt ? new Date(report.createdAt).toLocaleString(
                    language === 'en' ? 'en-US' : 'ar-SA',
                    { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    }
                  ) : 'N/A'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CHRONIC DISEASES */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>{language === 'en' ? 'Chronic Diseases' : 'الأمراض المزمنة'}</CardTitle>
          </CardHeader>
          <CardContent>
            {report.chronicDiseases && report.chronicDiseases.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {report.chronicDiseases.map((disease, index) => (
                  <span key={index} className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm">
                    {translateDisease(disease, language as 'en' | 'ar')}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">{language === 'en' ? 'None reported' : 'لا يوجد'}</p>
            )}
          </CardContent>
        </Card>

        {/* SYMPTOMS */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>{language === 'en' ? 'Symptoms' : 'الأعراض'}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-gray-700" dir="auto">
              {report.symptoms}
            </p>
          </CardContent>
        </Card>

        {/* AI ANALYSIS*/}
        {(report.aiAnalysis || report.aiAnalysisAr) && (() => {
          // Parse JSON safely with fallback
          let analysis: {
            possibleConditions?: string[]
            redFlags?: string
            recommendedTests?: string[]
            keyQuestions?: string[]
          } = {}
          
          try {
            const rawData = language === 'en' ? report.aiAnalysis : (report.aiAnalysisAr || report.aiAnalysis)
            if (rawData) {
              analysis = JSON.parse(rawData)
            }
          } catch (e) {
            // Fallback for old plain-text reports
            return (
              <Card className="mb-6 border-blue-200 bg-blue-50">
                <CardHeader>
                  <CardTitle className="text-blue-900">
                    {language === 'en' ? 'AI Analysis' : 'تحليل الذكاء الاصطناعي'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-wrap text-blue-900" dir="auto">
                    {language === 'en' ? report.aiAnalysis : (report.aiAnalysisAr || report.aiAnalysis)}
                  </p>
                </CardContent>
              </Card>
            )
          }

          const hasRedFlags = analysis.redFlags && 
            !analysis.redFlags.toLowerCase().includes('none') && 
            !analysis.redFlags.includes('لا يوجد')

          return (
            <div className="mb-6">
              {/* Header */}
              <div className="bg-gradient-to-br from-[#4299e1] to-[#3182ce] rounded-t-lg p-3 text-white">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"/>
                  </svg>
                  <h2 className="text-base font-semibold">
                    {language === 'en' ? 'AI Pre-Consultation Analysis' : 'تحليل ما قبل الاستشارة'}
                  </h2>
                </div>
              </div>

              {/* 2x2 Grid */}
              <div className="flex flex-col gap-3 p-3 bg-white rounded-b-lg border border-t-0 border-blue-200">

  {/* Section 1: Possible Conditions - Full Width */}
  <div className="bg-blue-50 rounded-md p-3 border border-blue-100">
    <div className="flex items-center gap-2 mb-2 pb-2 border-b border-blue-200">
      <svg className="w-4 h-4 text-[#3182ce]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/>
      </svg>
      <h3 className="text-sm font-semibold text-[#1a365d]">
        {language === 'en' ? 'Possible Conditions' : 'الحالات المحتملة'}
      </h3>
    </div>
    <ol className="space-y-1.5">
      {analysis.possibleConditions?.map((condition, index) => (
        <li key={index} className="flex gap-2">
          <span className="flex-shrink-0 w-4 h-4 bg-[#4299e1] text-white rounded-full flex items-center justify-center text-[10px] font-bold">
            {index + 1}
          </span>
          <p className="text-gray-700 leading-snug" dir="auto">{condition}</p>
        </li>
      ))}
    </ol>
  </div>

  {/* Section 2: Recommended Tests - Full Width */}
  <div className="bg-blue-50 rounded-md p-3 border border-blue-100">
    <div className="flex items-center gap-2 mb-2 pb-2 border-b border-blue-200">
      <svg className="w-4 h-4 text-[#3182ce]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"/>
      </svg>
      <h3 className="text-sm font-semibold text-[#1a365d]">
        {language === 'en' ? 'Recommended Tests' : 'الفحوصات الموصى بها'}
      </h3>
    </div>
    <ul className="space-y-1">
      {analysis.recommendedTests?.map((test, index) => (
        <li key={index} className="flex gap-1.5">
          <span className="text-[#4299e1] flex-shrink-0">•</span>
          <p className="text-gray-700 leading-snug" dir="auto">{test}</p>
        </li>
      ))}
    </ul>
  </div>

  {/* Section 3 & 4: Red Flags + Key Questions side by side */}
  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

    {/* Red Flags */}
    <div className={`rounded-md p-3 border ${
      hasRedFlags 
        ? 'bg-red-50 border-red-200' 
        : 'bg-blue-50 border-blue-100'
    }`}>
      <div className={`flex items-center gap-2 mb-2 pb-2 border-b ${
        hasRedFlags ? 'border-red-200' : 'border-blue-200'
      }`}>
        {hasRedFlags ? (
          <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
          </svg>
        ) : (
          <svg className="w-4 h-4 text-[#3182ce]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
        )}
        <h3 className={`text-sm font-semibold ${
          hasRedFlags ? 'text-red-900' : 'text-[#1a365d]'
        }`}>
          {language === 'en' ? 'Red Flags' : 'العلامات التحذيرية'}
        </h3>
      </div>
      <p className={`leading-snug ${
        hasRedFlags ? 'text-red-800 font-medium' : 'text-gray-700'
      }`} dir="auto">
        {analysis.redFlags}
      </p>
    </div>

    {/* Key Questions */}
    <div className="bg-blue-50 rounded-md p-3 border border-blue-100">
      <div className="flex items-center gap-2 mb-2 pb-2 border-b border-blue-200">
        <svg className="w-4 h-4 text-[#3182ce]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
        <h3 className="text-sm font-semibold text-[#1a365d]">
          {language === 'en' ? 'Key Questions' : 'أسئلة مهمة'}
        </h3>
      </div>
      <ul className="space-y-1.5">
        {analysis.keyQuestions?.map((question, index) => (
          <li key={index} className="flex gap-1.5">
            <span className="text-[#4299e1] font-semibold flex-shrink-0">Q{index + 1}.</span>
            <p className="text-gray-700 leading-snug italic" dir="auto">{question}</p>
          </li>
        ))}
      </ul>
    </div>

  </div>
</div>
</div>
          )
        })()}

        {/* STATUS & ACTIONS */}
        <Card>
          <CardHeader>
            <CardTitle>{language === 'en' ? 'Report Status' : 'حالة التقرير'}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-600">
                  {language === 'en' ? 'Current Status:' : 'الحالة الحالية:'}
                </span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  report.status === 'new' 
                    ? 'bg-green-100 text-green-700' 
                    : report.status === 'reviewed'
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-gray-100 text-gray-700'
                }`}>
                  {report.status === 'new' 
                    ? (language === 'en' ? 'New' : 'جديد')
                    : report.status === 'reviewed'
                    ? (language === 'en' ? 'Reviewed' : 'تمت المراجعة')
                    : (language === 'en' ? 'Completed' : 'مكتمل')
                  }
                </span>
              </div>

              {report.status !== 'reviewed' && (
                <Button 
                  onClick={() => updateReportStatus('reviewed')}
                  disabled={updating}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {updating 
                    ? (language === 'en' ? 'Updating...' : 'جاري التحديث...')
                    : (language === 'en' ? 'Mark as Reviewed' : 'تعيين كمراجع')
                  }
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  )
}