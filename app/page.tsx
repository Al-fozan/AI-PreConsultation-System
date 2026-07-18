'use client'

import Link from 'next/link'
import { useLanguage } from '@/lib/language-context'
import { LanguageToggle } from '@/components/ui/language-toggle'

export default function Home() {
  const { language } = useLanguage()

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-white p-6">

      <div className="absolute top-5 right-5">
        <LanguageToggle />
      </div>

      {/* Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-[#4299e1] to-[#3182ce] shadow-lg mb-5">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
          </svg>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
          {language === 'en' ? 'AI Pre-Consultation System' : 'نظام الاستشارة الأولية بالذكاء الاصطناعي'}
        </h1>
        <p className="text-gray-500 text-base sm:text-lg">
          {language === 'en' ? 'How are you accessing the system?' : 'كيف تصل إلى النظام؟'}
        </p>
      </div>

      {/* Portal buttons */}
      <div className="flex flex-col sm:flex-row gap-5 w-full max-w-md">

        <Link
          href="/patient"
          className="flex-1 flex flex-col items-center gap-3 bg-white border-2 border-blue-100 hover:border-[#4299e1] rounded-2xl p-8 shadow-sm hover:shadow-md transition-all duration-200 group"
        >
          <div className="w-14 h-14 rounded-full bg-blue-50 group-hover:bg-blue-100 flex items-center justify-center transition-colors">
            <svg className="w-7 h-7 text-[#4299e1]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <span className="text-lg font-semibold text-gray-800 group-hover:text-[#3182ce] transition-colors">
            {language === 'en' ? 'Patient' : 'مريض'}
          </span>
          <span className="text-sm text-gray-400 text-center">
            {language === 'en' ? 'Fill your pre-consultation form' : 'ملء نموذج الاستشارة الأولية'}
          </span>
        </Link>

        <Link
          href="/doctor"
          className="flex-1 flex flex-col items-center gap-3 bg-white border-2 border-blue-100 hover:border-[#4299e1] rounded-2xl p-8 shadow-sm hover:shadow-md transition-all duration-200 group"
        >
          <div className="w-14 h-14 rounded-full bg-blue-50 group-hover:bg-blue-100 flex items-center justify-center transition-colors">
            <svg className="w-7 h-7 text-[#4299e1]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <span className="text-lg font-semibold text-gray-800 group-hover:text-[#3182ce] transition-colors">
            {language === 'en' ? 'Doctor' : 'طبيب'}
          </span>
          <span className="text-sm text-gray-400 text-center">
            {language === 'en' ? 'Access your patient reports' : 'الوصول إلى تقارير المرضى'}
          </span>
        </Link>

      </div>
    </div>
  )
}
