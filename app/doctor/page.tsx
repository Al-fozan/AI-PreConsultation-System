'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/lib/language-context'
import { translations } from '@/lib/translations'
import { LanguageToggle } from '@/components/ui/language-toggle'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'

export default function DoctorLoginPage() {
  const router = useRouter()
  const { t, language } = useLanguage()

  // State
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Handle Login Submission
  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    // Validate email
    if (!email) {
      setError(t(translations.doctorLogin.errors.emailRequired))
      setLoading(false)
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(t(translations.doctorLogin.errors.emailInvalid))
      setLoading(false)
      return
    }

    // Validate password
    if (!password) {
      setError(language === 'en' ? 'Password is required' : 'كلمة المرور مطلوبة')
      setLoading(false)
      return
    }

    try {
      // Send email and password to login API
      const response = await fetch('/api/doctors/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password })
      })
      
      const data = await response.json()

      if (data.success) {
        // Store doctor info in localStorage
        localStorage.setItem('doctorId', data.doctor.id.toString())
        localStorage.setItem('doctorEmail', data.doctor.email)
        localStorage.setItem('doctorName', data.doctor.name)
        localStorage.setItem('doctorNameAr', data.doctor.nameAr)
        
        // Redirect to dashboard
        setTimeout(() => {
          setLoading(false)
          router.push('/doctor/dashboard')
        }, 500)
      } else {
        setError(data.error || t(translations.doctorLogin.errors.emailNotFound))
        setLoading(false)
      }
    } catch (error) {
      console.error('Login error:', error)
      setError('Login failed. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#10b981] to-[#059669] flex items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[450px] bg-white rounded-[20px] shadow-2xl p-4 sm:p-7 my-4 sm:my-0">
        
        {/* LANGUAGE TOGGLE */}
        <div className="flex justify-end mb-4">
          <LanguageToggle />
        </div>

        {/* ICON */}
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
            </svg>
          </div>
        </div>

        {/* TITLE */}
        <h1 className="text-2xl sm:text-3xl font-bold text-center mb-2 text-gray-800">
          {t(translations.doctorLogin.title)}
        </h1>

        {/* SUBTITLE */}
        <p className="text-center text-gray-600 text-sm mb-6">
          {language === 'en' ? 'Enter your credentials to access your dashboard' : 'أدخل بياناتك للوصول إلى لوحة التحكم'}
        </p>

        {/* ERROR ALERT */}
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* LOGIN FORM */}
        <form onSubmit={handleEmailSubmit} className="space-y-4">
          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">
              {t(translations.doctorLogin.emailLabel)}
            </Label>
            <Input
              id="email"
              type="email"
              placeholder={t(translations.doctorLogin.emailPlaceholder)}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              dir={language === 'ar' ? 'rtl' : 'ltr'}
            />
          </div>

          {/* Password */}
          <div className="space-y-2">
            <Label htmlFor="password">
              {language === 'en' ? 'Password' : 'كلمة المرور'}
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder={language === 'en' ? 'Enter your password' : 'أدخل كلمة المرور'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                required
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                disabled={loading}
              >
                {showPassword ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/>
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                  </svg>
                )}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
            disabled={loading}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                </svg>
                {language === 'en' ? 'Logging in...' : 'جاري تسجيل الدخول...'}
              </span>
            ) : (
              language === 'en' ? 'Login' : 'تسجيل الدخول'
            )}
          </Button>
        </form>

      </div>
    </div>
  )
}