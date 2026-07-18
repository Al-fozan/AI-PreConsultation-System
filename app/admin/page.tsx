'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/lib/language-context'
import { translations } from '@/lib/translations'
import { validateAdmin } from '@/lib/admin-auth'
import { LanguageToggle } from '@/components/ui/language-toggle'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'

export default function AdminLoginPage() {
  const router = useRouter()
  const { t, language } = useLanguage()

  // State
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  // Handle Login
  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    // Validate username
    if (!username) {
      setError(language === 'en' ? 'Username is required' : 'اسم المستخدم مطلوب')
      setLoading(false)
      return
    }

    // Validate password
    if (!password) {
      setError(t(translations.adminLogin.errors.passwordRequired))
      setLoading(false)
      return
    }

    // Check credentials
    const admin = validateAdmin(username, password)
    
    if (!admin) {
      setError(t(translations.adminLogin.errors.invalidCredentials))
      setLoading(false)
      return
    }

    // Success - redirect to dashboard
    console.log('Admin logged in:', admin.name)
    setTimeout(() => {
      setLoading(false)
      router.push('/admin/dashboard')
    }, 500)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] flex items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[450px] bg-white rounded-[20px] shadow-2xl p-4 sm:p-7 my-4 sm:my-0">
        
        {/* LANGUAGE TOGGLE */}
        <div className="flex justify-end mb-4">
          <LanguageToggle />
        </div>

        {/* ICON */}
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center">
            <svg className="w-10 h-10 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
            </svg>
          </div>
        </div>

        {/* TITLE */}
        <h1 className="text-2xl sm:text-3xl font-bold text-center mb-2 text-gray-800">
          {t(translations.adminLogin.title)}
        </h1>

        {/* SUBTITLE */}
        <p className="text-center text-gray-600 text-sm mb-6">
          {t(translations.adminLogin.subtitle)}
        </p>

        {/* ERROR ALERT */}
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* LOGIN FORM */}
        <form onSubmit={handleLogin} className="space-y-4">
          {/* USERNAME */}
          <div className="space-y-2">
            <Label htmlFor="username">
              {language === 'en' ? 'Username' : 'اسم المستخدم'}
            </Label>
            <Input
              id="username"
              type="text"
              placeholder={language === 'en' ? 'Enter your username' : 'أدخل اسم المستخدم'}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
              dir={language === 'ar' ? 'rtl' : 'ltr'}
            />
          </div>

          {/* PASSWORD */}
          <div className="space-y-2">
            <Label htmlFor="password">
              {t(translations.adminLogin.passwordLabel)}
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder={t(translations.adminLogin.passwordPlaceholder)}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                dir={language === 'ar' ? 'rtl' : 'ltr'}
              />
              {/* Show/Hide Password Button */}
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute top-1/2 -translate-y-1/2 end-3 text-gray-500 hover:text-gray-700"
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

          {/* LOGIN BUTTON */}
          <Button
            type="submit"
            className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800"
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
              t(translations.adminLogin.login)
            )}
          </Button>
        </form>

      </div>
    </div>
  )
}