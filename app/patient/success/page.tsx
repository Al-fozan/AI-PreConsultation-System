'use client'

import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import { useLanguage } from '@/lib/language-context'
import { translations } from '@/lib/translations'
import { LanguageToggle } from '@/components/ui/language-toggle'

function SuccessContent() {
  const { t } = useLanguage()
  const searchParams = useSearchParams()
  const reportId = searchParams.get('reportId')

  return (
    <div className="min-h-screen flex items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[500px] bg-white rounded-[20px] shadow-2xl p-6 sm:p-8 my-4 sm:my-0">
        
        {/* LANGUAGE TOGGLE */}
        <div className="flex justify-end mb-6">
          <LanguageToggle />
        </div>

        {/* SUCCESS ICON */}
        <div className="flex justify-center mb-6">
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center animate-pulse">
            <svg 
              className="w-14 h-14 text-green-600" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={3} 
                d="M5 13l4 4L19 7" 
              />
            </svg>
          </div>
        </div>

        {/* TITLE */}
        <h1 className="text-2xl sm:text-3xl font-bold text-center mb-3 text-green-600">
          {t(translations.successPage.title)}
        </h1>
        
        {/* SUBTITLE */}
        <p className="text-center text-gray-600 text-base sm:text-lg mb-6 font-medium">
          {t(translations.successPage.subtitle)}
        </p>


        {/* MESSAGE */}
        <div className="text-gray-700 text-sm sm:text-base text-center leading-relaxed px-2">
          {t(translations.successPage.message)}
        </div>

      </div>
    </div>
  )
}

export default function SuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    }>
      <SuccessContent />
    </Suspense>
  )
}