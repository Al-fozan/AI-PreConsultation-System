'use client'

import { useLanguage } from '@/lib/language-context'
import { useEffect } from 'react'

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage()

  // Update HTML dir attribute when language changes
  useEffect(() => {
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.lang = language
  }, [language])

  return (
    <button
      onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
      className="px-3 py-1.5 sm:px-4 sm:py-2 bg-[#4299e1] hover:bg-[#3182ce] text-white rounded-lg transition-all duration-300 font-medium text-xs sm:text-sm shadow-md"
    >
      {language === 'en' ? 'العربية' : 'English'}
    </button>
  )
}