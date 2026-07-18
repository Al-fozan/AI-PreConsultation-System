'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/lib/language-context'
import { translations } from '@/lib/translations'
import { specialties } from '@/lib/doctors'
import { LanguageToggle } from '@/components/ui/language-toggle'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

// Type for Doctor (from database)
type Doctor = {
  id: number
  userId: number
  name: string
  nameAr: string
  specialty: string
  specialtyAr: string
  email: string
  createdAt: Date | null
  updatedAt: Date | null
}

export default function AdminDashboard() {
  const router = useRouter()
  const { t, language } = useLanguage()

  // State
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  // Details/Edit Dialog States
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false)
  const [editDoctor, setEditDoctor] = useState({
    id: 0,
    name: '',
    nameAr: '',
    email: '',
    specialty: '',
    specialtyAr: '',
    password: ''
  })

  // Add Doctor Form State
  const [newDoctor, setNewDoctor] = useState({
    name: '',
    nameAr: '',
    email: '',
    specialty: '',
    specialtyAr: '',
    password: ''
  })

  // Fetch doctors from database on component mount
  useEffect(() => {
    fetchDoctors()
  }, [])

  // Fetch all doctors from API
  async function fetchDoctors() {
    try {
      setLoading(true)
      const response = await fetch('/api/doctors')
      const data = await response.json()

      if (data.success) {
        setDoctors(data.doctors)
      } else {
        setErrorMessage('Failed to load doctors')
      }
    } catch (error) {
      console.error('Error fetching doctors:', error)
      setErrorMessage('Error loading doctors')
    } finally {
      setLoading(false)
    }
  }

  // Filter doctors based on search
  const filteredDoctors = doctors.filter(doctor => 
    doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doctor.nameAr.includes(searchQuery) ||
    doctor.specialty.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Handle Add Doctor
  async function handleAddDoctor(e: React.FormEvent) {
    e.preventDefault()
    
    try {
      const response = await fetch('/api/doctors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newDoctor),
      })

      const data = await response.json()

      if (data.success) {
        // Reset form
        setNewDoctor({ name: '', nameAr: '', email: '', specialty: '', specialtyAr: '', password: '' })
        setIsAddDialogOpen(false)
        
        // Refresh doctors list
        await fetchDoctors()
        
        // Show success message
        setSuccessMessage(t(translations.adminDashboard.doctorAdded))
        setTimeout(() => setSuccessMessage(''), 3000)
      } else {
        setErrorMessage(data.error || 'Failed to add doctor')
        setTimeout(() => setErrorMessage(''), 3000)
      }
    } catch (error) {
      console.error('Error adding doctor:', error)
      setErrorMessage('Error adding doctor')
      setTimeout(() => setErrorMessage(''), 3000)
    }
  }

  // Open doctor details for editing
  async function handleOpenDetails(doctor: Doctor) {
    // Fetch full doctor details including password
    try {
      const response = await fetch(`/api/doctors/${doctor.id}`)
      const data = await response.json()
      
      if (data.success) {
        setEditDoctor({
          id: data.doctor.id,
          name: data.doctor.name,
          nameAr: data.doctor.nameAr,
          email: data.doctor.email,
          specialty: data.doctor.specialty,
          specialtyAr: data.doctor.specialtyAr,
          password: data.doctor.password || ''
        })
        setIsDetailsDialogOpen(true)
      }
    } catch (error) {
      console.error('Error fetching doctor details:', error)
    }
  }

  // Handle Update Doctor
  async function handleUpdateDoctor(e: React.FormEvent) {
    e.preventDefault()
    
    try {
      const response = await fetch('/api/doctors', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editDoctor),
      })

      const data = await response.json()

      if (data.success) {
        setIsDetailsDialogOpen(false)
        
        // Refresh doctors list
        await fetchDoctors()
        
        // Show success message
        setSuccessMessage(language === 'en' ? 'Doctor updated successfully!' : 'تم تحديث الطبيب بنجاح!')
        setTimeout(() => setSuccessMessage(''), 3000)
      } else {
        setErrorMessage(data.error || 'Failed to update doctor')
        setTimeout(() => setErrorMessage(''), 3000)
      }
    } catch (error) {
      console.error('Error updating doctor:', error)
      setErrorMessage('Error updating doctor')
      setTimeout(() => setErrorMessage(''), 3000)
    }
  }

  // Handle Delete Doctor (from details dialog)
  async function handleDeleteDoctor() {
    if (confirm(`${t(translations.adminDashboard.confirmDelete)}\n${editDoctor.name}`)) {
      try {
        const response = await fetch(`/api/doctors?id=${editDoctor.id}`, {
          method: 'DELETE',
        })

        const data = await response.json()

        if (data.success) {
          setIsDetailsDialogOpen(false)
          
          // Refresh doctors list
          await fetchDoctors()
          
          setSuccessMessage(t(translations.adminDashboard.doctorDeleted))
          setTimeout(() => setSuccessMessage(''), 3000)
        } else {
          setErrorMessage(data.error || 'Failed to delete doctor')
          setTimeout(() => setErrorMessage(''), 3000)
        }
      } catch (error) {
        console.error('Error deleting doctor:', error)
        setErrorMessage('Error deleting doctor')
        setTimeout(() => setErrorMessage(''), 3000)
      }
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* HEADER */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {t(translations.adminDashboard.title)}
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                {t(translations.adminDashboard.welcome)}, System Administrator
              </p>
            </div>

            <div className="flex gap-3">
              <LanguageToggle />
              <Button 
                variant="outline"
                onClick={() => router.push('/admin')}
              >
                {t(translations.adminDashboard.logout)}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* SUCCESS MESSAGE */}
        {successMessage && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-800 font-medium">{successMessage}</p>
          </div>
        )}

        {/* ERROR MESSAGE */}
        {errorMessage && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 font-medium">{errorMessage}</p>
          </div>
        )}

        {/* STATS CARD */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
              </svg>
              {t(translations.adminDashboard.totalDoctors)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold text-purple-600">
              {loading ? '...' : doctors.length}
            </p>
          </CardContent>
        </Card>

        {/* ACTION BUTTONS */}
        <div className="mb-6 flex gap-4">
          <Button 
            onClick={() => setIsAddDialogOpen(true)}
            className="bg-purple-600 hover:bg-purple-700"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/>
            </svg>
            {t(translations.adminDashboard.addDoctor)}
          </Button>
        </div>

        {/* MANAGE DOCTORS SECTION */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>{t(translations.adminDashboard.manageDoctors)}</CardTitle>
              <Input
                type="text"
                placeholder={t(translations.adminDashboard.search)}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="max-w-sm"
                dir={language === 'ar' ? 'rtl' : 'ltr'}
              />
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-center text-gray-500 py-8">Loading doctors...</p>
            ) : filteredDoctors.length === 0 ? (
              <p className="text-center text-gray-500 py-8">
                {t(translations.adminDashboard.noDoctors)}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t(translations.adminDashboard.name)}</TableHead>
                      <TableHead>{t(translations.adminDashboard.specialty)}</TableHead>
                      <TableHead className="text-right">{t(translations.adminDashboard.actions)}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredDoctors.map((doctor) => (
                      <TableRow key={doctor.id}>
                        <TableCell className="font-medium">
                          {language === 'en' ? doctor.name : doctor.nameAr}
                        </TableCell>
                        <TableCell>{language === 'en' ? doctor.specialty : doctor.specialtyAr}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenDetails(doctor)}
                            className="bg-blue-50 hover:bg-blue-100 text-blue-600 border-blue-200"
                          >
                            {language === 'en' ? 'Details' : 'التفاصيل'}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

      </div>

      {/* ADD DOCTOR DIALOG */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{t(translations.adminDashboard.addDoctorTitle)}</DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleAddDoctor}>
            <div className="space-y-4 py-4">
              {/* Doctor Name (English) */}
              <div className="space-y-2">
                <Label htmlFor="name">
                  {t(translations.adminDashboard.doctorName)}
                </Label>
                <Input
                  id="name"
                  value={newDoctor.name}
                  onChange={(e) => setNewDoctor({...newDoctor, name: e.target.value})}
                  placeholder={t(translations.adminDashboard.doctorNamePlaceholder)}
                  required
                />
              </div>

              {/* Doctor Name (Arabic) */}
              <div className="space-y-2">
                <Label htmlFor="nameAr">
                  {t(translations.adminDashboard.doctorNameAr)}
                </Label>
                <Input
                  id="nameAr"
                  value={newDoctor.nameAr}
                  onChange={(e) => setNewDoctor({...newDoctor, nameAr: e.target.value})}
                  placeholder={t(translations.adminDashboard.doctorNameArPlaceholder)}
                  required
                  dir="rtl"
                />
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email">
                  {t(translations.adminDashboard.doctorEmail)}
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={newDoctor.email}
                  onChange={(e) => setNewDoctor({...newDoctor, email: e.target.value})}
                  placeholder={t(translations.adminDashboard.doctorEmailPlaceholder)}
                  required
                />
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label htmlFor="password">
                  {language === 'en' ? 'Password' : 'كلمة المرور'}
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={newDoctor.password}
                  onChange={(e) => setNewDoctor({...newDoctor, password: e.target.value})}
                  placeholder={language === 'en' ? 'Set doctor password' : 'تعيين كلمة مرور الطبيب'}
                  required
                  minLength={6}
                />
              </div>

              {/* Specialty */}
              <div className="space-y-2">
                <Label htmlFor="specialty">
                  {t(translations.adminDashboard.specialty)}
                </Label>
                <Select
                  value={newDoctor.specialty}
                  onValueChange={(value) => {
                    const specialtyObj = specialties.find(s => s.en === value)
                    setNewDoctor({
                      ...newDoctor, 
                      specialty: value,
                      specialtyAr: specialtyObj?.ar || ''
                    })
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t(translations.adminDashboard.selectSpecialty)} />
                  </SelectTrigger>
                  <SelectContent>
                    {specialties.map((specialty) => (
                      <SelectItem key={specialty.en} value={specialty.en}>
                        {language === 'en' ? specialty.en : specialty.ar}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddDialogOpen(false)}
              >
                {t(translations.adminDashboard.cancel)}
              </Button>
              <Button type="submit" className="bg-purple-600 hover:bg-purple-700">
                {t(translations.adminDashboard.save)}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* DOCTOR DETAILS/EDIT DIALOG */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{language === 'en' ? 'Doctor Details' : 'تفاصيل الطبيب'}</DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleUpdateDoctor}>
            <div className="space-y-4 py-4">
              {/* Doctor Name (English) */}
              <div className="space-y-2">
                <Label htmlFor="edit-name">
                  {t(translations.adminDashboard.doctorName)}
                </Label>
                <Input
                  id="edit-name"
                  value={editDoctor.name}
                  onChange={(e) => setEditDoctor({...editDoctor, name: e.target.value})}
                  required
                />
              </div>

              {/* Doctor Name (Arabic) */}
              <div className="space-y-2">
                <Label htmlFor="edit-nameAr">
                  {t(translations.adminDashboard.doctorNameAr)}
                </Label>
                <Input
                  id="edit-nameAr"
                  value={editDoctor.nameAr}
                  onChange={(e) => setEditDoctor({...editDoctor, nameAr: e.target.value})}
                  required
                  dir="rtl"
                />
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="edit-email">
                  {t(translations.adminDashboard.doctorEmail)}
                </Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={editDoctor.email}
                  onChange={(e) => setEditDoctor({...editDoctor, email: e.target.value})}
                  required
                />
              </div>

              {/* Password (Optional) */}
              <div className="space-y-2">
                <Label htmlFor="edit-password">
                  {language === 'en' ? 'Password' : 'كلمة المرور)'}
                </Label>
                <Input
                  id="edit-password"
                  type="text"
                  value={editDoctor.password}
                  onChange={(e) => setEditDoctor({...editDoctor, password: e.target.value})}
                  placeholder={language === 'en' ? 'Enter new password' : 'أدخل كلمة مرور جديدة'}
                  minLength={6}
                />
              </div>

              {/* Specialty */}
              <div className="space-y-2">
                <Label htmlFor="edit-specialty">
                  {t(translations.adminDashboard.specialty)}
                </Label>
                <Select
                  value={editDoctor.specialty}
                  onValueChange={(value) => {
                    const specialtyObj = specialties.find(s => s.en === value)
                    setEditDoctor({
                      ...editDoctor, 
                      specialty: value,
                      specialtyAr: specialtyObj?.ar || ''
                    })
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {specialties.map((specialty) => (
                      <SelectItem key={specialty.en} value={specialty.en}>
                        {language === 'en' ? specialty.en : specialty.ar}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter className="flex justify-between">
              <Button
                type="button"
                variant="destructive"
                onClick={handleDeleteDoctor}
              >
                {t(translations.adminDashboard.delete)}
              </Button>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDetailsDialogOpen(false)}
                >
                  {t(translations.adminDashboard.cancel)}
                </Button>
                <Button type="submit" className="bg-purple-600 hover:bg-purple-700">
                  {language === 'en' ? 'Update' : 'تحديث'}
                </Button>
              </div>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}