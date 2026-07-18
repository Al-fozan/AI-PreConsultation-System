'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/lib/language-context'
import { LanguageToggle } from '@/components/ui/language-toggle'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { translations, translateDisease } from '@/lib/translations'

// Type for Report from database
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
  createdAt: Date | null
}

export default function DoctorDashboard() {
  const router = useRouter()
  const { t, language } = useLanguage()

  // State
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Get doctor info from localStorage
  const [doctorName, setDoctorName] = useState('')
  const [doctorNameAr, setDoctorNameAr] = useState('')
  const [doctorId, setDoctorId] = useState<number | null>(null)

  // Get doctor info from localStorage
  useEffect(() => {
    const storedDoctorId = localStorage.getItem('doctorId')
    const storedDoctorName = localStorage.getItem('doctorName')
    const storedDoctorNameAr = localStorage.getItem('doctorNameAr')
    
    if (storedDoctorId) {
      setDoctorId(parseInt(storedDoctorId))
    }
    
    if (storedDoctorName) {
      setDoctorName(storedDoctorName)
    }
    
    if (storedDoctorNameAr) {
      setDoctorNameAr(storedDoctorNameAr)
    }
  }, [])

  // Fetch reports when doctorId is available
  useEffect(() => {
    if (doctorId) {
      fetchReports()
    }
  }, [doctorId])

  async function fetchReports() {
    try {
      setLoading(true)
      const response = await fetch(`/api/reports?doctorId=${doctorId}`)
      const data = await response.json()

      if (data.success) {
        setReports(data.reports)
      } else {
        setError('Failed to load reports')
      }
    } catch (error) {
      console.error('Error fetching reports:', error)
      setError('Error loading reports')
    } finally {
      setLoading(false)
    }
  }

  // Filter new and reviewed reports
  const newReports = reports.filter(r => r.status === 'new')
  const reviewedReports = reports.filter(r => r.status === 'reviewed')

  return (
    <div className="min-h-screen bg-gray-50">
      {/* HEADER */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            {/* Title */}
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {t(translations.doctorDashboard.title)}
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                {t(translations.doctorDashboard.welcome)}, {language === 'en' 
                  ? (doctorName ? `Dr. ${doctorName}` : 'Doctor')
                  : (doctorNameAr ? `د. ${doctorNameAr}` : 'طبيب')
                }
              </p>
            </div>

            {/* Language Toggle & Logout */}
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* ERROR MESSAGE */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* LOADING STATE */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Loading reports...</p>
          </div>
        ) : (
          <>
            {/* NEW REPORTS SECTION */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                {t(translations.doctorDashboard.newReports)} ({newReports.length})
              </h2>
              
              {newReports.length === 0 ? (
                <p className="text-gray-500">
                  {t(translations.doctorDashboard.noReports)}
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {newReports.map((report) => (
                    <ReportCard 
                      key={report.id} 
                      report={report}
                      language={language}
                      t={t}
                      onViewClick={() => router.push(`/doctor/reports/${report.id}`)}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* REVIEWED REPORTS SECTION */}
            <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                {language === 'en' ? 'Reviewed Reports' : 'التقارير المراجعة'} ({reviewedReports.length})
              </h2>
              
              {reviewedReports.length === 0 ? (
                <p className="text-gray-500">
                  {language === 'en' ? 'No reviewed reports found' : 'لم يتم العثور على تقارير مراجعة'}
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {reviewedReports.map((report) => (
                    <ReportCard 
                      key={report.id} 
                      report={report}
                      language={language}
                      t={t}
                      onViewClick={() => router.push(`/doctor/reports/${report.id}`)}
                    />
                  ))}
                </div>
              )}
            </div>
          </>
        )}

      </div>
    </div>
  )
}

// REPORT CARD COMPONENT
function ReportCard({ report, language, t, onViewClick }: {
  report: Report
  language: string
  t: any
  onViewClick: () => void
}) {
  return (
    <Card 
      className="hover:shadow-lg transition-shadow cursor-pointer"
      onClick={onViewClick}
    >
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-semibold text-lg">
              {report.patientName}
            </h3>
            <p className="text-sm text-gray-500">
              {report.gender === 'male' 
                ? (language === 'en' ? 'Male' : 'ذكر')
                : (language === 'en' ? 'Female' : 'أنثى')
              }, {report.age} {language === 'en' ? 'years' : 'سنة'}
            </p>
          </div>
          
          {/* Status Badge */}
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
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
      </CardHeader>

      <CardContent className="pb-3">
        {/* Symptoms Preview */}
        <p className="text-sm text-gray-600 line-clamp-2" dir={language === 'ar' ? 'rtl' : 'ltr'}>
          {report.symptoms}
        </p>

        {/* Chronic Diseases */}
        {report.chronicDiseases && report.chronicDiseases.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {report.chronicDiseases.slice(0, 2).map((disease, index) => (
              <span key={index} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                {translateDisease(disease, language as 'en' | 'ar')}
              </span>
            ))}
            {report.chronicDiseases.length > 2 && (
              <span className="text-xs text-gray-500">
                +{report.chronicDiseases.length - 2} more
              </span>
            )}
          </div>
        )}
      </CardContent>

      <CardFooter className="pt-3 border-t">
        <div className="w-full flex justify-between items-center text-xs text-gray-500">
          <span>
            {t(translations.doctorDashboard.submittedOn)} {' '}
            {report.createdAt ? new Date(report.createdAt).toLocaleDateString(
              language === 'en' ? 'en-US' : 'ar-SA'
            ) : 'N/A'}
          </span>
        </div>
      </CardFooter>
    </Card>
  )
}