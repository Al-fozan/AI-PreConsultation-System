'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/lib/language-context'
import { translations } from '@/lib/translations'
import { LanguageToggle } from '@/components/ui/language-toggle'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Checkbox } from '@/components/ui/checkbox'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
} from "@/components/ui/combobox"

type ChronicDiseaseKey = 
  | 'diabetes' 
  | 'hypertension' 
  | 'heartDisease' 
  | 'asthma' 
  | 'kidneyDisease'
  | 'copd'
  | 'cancer'
  | 'stroke'
  | 'arthritis'
  | 'osteoporosis'
  | 'alzheimers'
  | 'parkinsons'
  | 'epilepsy'
  | 'thyroidDisease'
  | 'liverDisease'
  | 'hepatitis'
  | 'crohnsDisease'
  | 'ulcerativeColitis'
  | 'lupus'
  | 'multiplesclerosis'
  | 'fibromyalgia'
  | 'depression'
  | 'anxiety'
  | 'bipolarDisorder'
  | 'schizophrenia'
  | 'hivAids'
  | 'tuberculosis'
  | 'celiacDisease'
  | 'psoriasis'
  | 'eczema'
  | 'anemia'

const chronicDiseasesOptions: Array<{ value: string; labelKey: ChronicDiseaseKey }> = [
  { value: 'diabetes', labelKey: 'diabetes' },
  { value: 'hypertension', labelKey: 'hypertension' },
  { value: 'heart-disease', labelKey: 'heartDisease' },
  { value: 'asthma', labelKey: 'asthma' },
  { value: 'kidney-disease', labelKey: 'kidneyDisease' },
  { value: 'copd', labelKey: 'copd' },
  { value: 'cancer', labelKey: 'cancer' },
  { value: 'stroke', labelKey: 'stroke' },
  { value: 'arthritis', labelKey: 'arthritis' },
  { value: 'osteoporosis', labelKey: 'osteoporosis' },
  { value: 'alzheimers', labelKey: 'alzheimers' },
  { value: 'parkinsons', labelKey: 'parkinsons' },
  { value: 'epilepsy', labelKey: 'epilepsy' },
  { value: 'thyroid-disease', labelKey: 'thyroidDisease' },
  { value: 'liver-disease', labelKey: 'liverDisease' },
  { value: 'hepatitis', labelKey: 'hepatitis' },
  { value: 'crohns-disease', labelKey: 'crohnsDisease' },
  { value: 'ulcerative-colitis', labelKey: 'ulcerativeColitis' },
  { value: 'lupus', labelKey: 'lupus' },
  { value: 'multiple-sclerosis', labelKey: 'multiplesclerosis' },
  { value: 'fibromyalgia', labelKey: 'fibromyalgia' },
  { value: 'depression', labelKey: 'depression' },
  { value: 'anxiety', labelKey: 'anxiety' },
  { value: 'bipolar-disorder', labelKey: 'bipolarDisorder' },
  { value: 'schizophrenia', labelKey: 'schizophrenia' },
  { value: 'hiv-aids', labelKey: 'hivAids' },
  { value: 'tuberculosis', labelKey: 'tuberculosis' },
  { value: 'celiac-disease', labelKey: 'celiacDisease' },
  { value: 'psoriasis', labelKey: 'psoriasis' },
  { value: 'eczema', labelKey: 'eczema' },
  { value: 'anemia', labelKey: 'anemia' },
]

type Doctor = {
  id: number
  name: string
  nameAr: string
  specialty: string
  specialtyAr: string
}

export default function PatientPage() {
  const router = useRouter()
  const { t, language } = useLanguage()

  // Doctors from database
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [loadingDoctors, setLoadingDoctors] = useState(true)

  // Form state
  const [fullName, setFullName] = useState('')
  const [nationalId, setNationalId] = useState('')
  const [selectedDoctor, setSelectedDoctor] = useState('')
  const [gender, setGender] = useState('')
  const [age, setAge] = useState('')
  const [selectedChronicDiseases, setSelectedChronicDiseases] = useState<typeof chronicDiseasesOptions>([])
  const [noDiseases, setNoDiseases] = useState(false)
  const [symptoms, setSymptoms] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [isListening, setIsListening] = useState(false) 
  const [recognition, setRecognition] = useState<any>(null)

  // AI Assistant state
  const [showAIDialog, setShowAIDialog] = useState(false)
  const [aiStatus, setAiStatus] = useState('')
  const [aiTranscript, setAiTranscript] = useState('')
  const [isAIConnected, setIsAIConnected] = useState(false)
  const [isAISpeaking, setIsAISpeaking] = useState(false) 
  const [isUserSpeaking, setIsUserSpeaking] = useState(false) 

  const wsRef = useRef<WebSocket | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const audioQueueRef = useRef<Int16Array[]>([])
  const isPlayingRef = useRef(false)
  const collectedDataRef = useRef<any>({})

  useEffect(() => {
    fetchDoctors()
  }, [])

  async function fetchDoctors() {
    try {
      const response = await fetch('/api/doctors')
      const data = await response.json()
      
      if (data.success) {
        setDoctors(data.doctors)
      }
    } catch (error) {
      console.error('Error loading doctors:', error)
    } finally {
      setLoadingDoctors(false)
    }
  }

  // Initialize speech recognition for symptoms field
  useEffect(() => {
    if (typeof window !== 'undefined' && !recognition) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      
      if (SpeechRecognition) {
        const recognitionInstance = new SpeechRecognition()
        recognitionInstance.continuous = true
        recognitionInstance.interimResults = true
        
        recognitionInstance.onresult = (event: any) => {
          let finalTranscript = ''
          
          for (let i = event.resultIndex; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript + ' '
            }
          }
          
          if (finalTranscript) {
            setSymptoms(prev => prev ? `${prev} ${finalTranscript}` : finalTranscript)
          }
        }
        
        recognitionInstance.onerror = (event: any) => {
          console.error('Speech error:', event.error)
          if (event.error !== 'no-speech') {
            setIsListening(false)
          }
        }
        
        recognitionInstance.onend = () => {
          setIsListening(false)
        }
        
        setRecognition(recognitionInstance)
      }
    }
  }, [])

  const doctorsBySpecialty = doctors.reduce((acc, doctor) => {
    if (!acc[doctor.specialty]) {
      acc[doctor.specialty] = []
    }
    acc[doctor.specialty].push(doctor)
    return acc
  }, {} as Record<string, Doctor[]>)

  function toggleSpeechRecognition() {
    if (!recognition) {
      alert(language === 'en' 
        ? 'Speech recognition is not supported in your browser.' 
        : 'التعرف على الكلام غير مدعوم في متصفحك.'
      )
      return
    }

    if (isListening) {
      try {
        recognition.stop()
      } catch (error) {
        console.log('Stop error:', error)
      }
      setIsListening(false)
    } else {
      try {
        recognition.lang = language === 'ar' ? 'ar-SA' : 'en-US'
        recognition.start()
        setIsListening(true)
      } catch (error: any) {
        console.error('Start error:', error)
        alert(language === 'en'
          ? 'Could not start microphone. Please check permissions.'
          : 'لا يمكن بدء الميكروفون. يرجى التحقق من الأذونات.'
        )
        setIsListening(false)
      }
    }
  }

  // AI Assistant Functions
  async function startAIAssistant() {

      // Check if doctors are loaded
      if (doctors.length === 0) {
        alert(language === 'en' 
          ? 'Loading doctors... Please try again in a moment.' 
          : 'جاري تحميل الأطباء... يرجى المحاولة مرة أخرى.'
        )
        return
      }
    setShowAIDialog(true)
    setAiStatus(language === 'en' ? 'Requesting microphone access...' : 'طلب الوصول إلى الميكروفون...')
    setAiTranscript('')
    collectedDataRef.current = {}
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          channelCount: 1,
          sampleRate: 24000,
        } 
      })
      
      setAiStatus(language === 'en' ? 'Connecting to AI...' : 'الاتصال بالذكاء الاصطناعي...')

      const audioContext = new AudioContext({ sampleRate: 24000 })
      audioContextRef.current = audioContext

      const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY
      if (!apiKey) {
        setAiStatus(language === 'en' ? 'Error: API key not found' : 'خطأ: لم يتم العثور على مفتاح API')
        return
      }

      const ws = new WebSocket(
        `wss://api.openai.com/v1/realtime?model=gpt-realtime-2`,
        ['realtime', `openai-insecure-api-key.${apiKey}`]
      )

      wsRef.current = ws

      ws.onopen = () => {
        setAiStatus(language === 'en' ? '✅ AI Connected!' : '✅ تم الاتصال بالذكاء الاصطناعي!')
        setIsAIConnected(true)

        // Build doctor list for AI
        const doctorsList = doctors.map(d => 
          language === 'en' 
            ? `${d.name} (${d.specialty})`
            : `${d.nameAr} (${d.specialtyAr})`
        ).join(', ')

        // Send configuration with instructions
        ws.send(JSON.stringify({
          type: 'session.update',
          session: {
            type: 'realtime',
            model: 'gpt-realtime-2',
            reasoning: {
              effort: 'low'
            },
            audio: {
              output: { voice: 'sage' }
            },
            instructions: `You are a friendly medical assistant helping patients fill out a consultation form.

CRITICAL LANGUAGE RULE: You MUST speak ONLY in ${language === 'en' ? 'English' : 'Arabic'} throughout the ENTIRE conversation. 
${language === 'ar' ? 'تحدث بالعربية فقط في كل الوقت. لا تستخدم أي كلمة إنجليزية أبداً. استخدم "لا يوجد" بدلاً من "none".' : ''}

Collect this information in order, asking ONE question at a time:
1. Full Name
2. National ID (10 digits)
3. Age (1-100)
4. Gender (male or female)
5. Which doctor they want to see from this list:

${doctorsList}

READ THE ENTIRE LIST to the patient, then ask them to choose by name.

6. Chronic diseases (diabetes, hypertension, heart disease, asthma, kidney disease, or others - if none, say "${language === 'ar' ? 'لا يوجد' : 'none'}")
7. Symptoms (what brings them in today)

CONVERSATION RULES:
- Ask ONE question at a time and wait for the answer
- Be warm and conversational
- Keep each response to 1-2 sentences
- Speak ONLY in ${language === 'en' ? 'English' : 'Arabic'} - NO language mixing

CONVERSATION ENDING RULES:
- After collecting ALL 7 items, say: "${language === 'en' ? 'Thank you! I have collected your information. You can now apply it to the form.' : 'شكراً لك! لقد جمعت معلوماتك. يمكنك الآن تطبيقها على النموذج.'}"

Then output EXACTLY this JSON format on ONE LINE with no extra text:
{"name":"full name here","nationalId":"10 digits","age":number,"gender":"male or female","doctor":"doctor name","chronicDiseases":[],"symptoms":"symptoms here"}

Start by greeting warmly and asking for their full name.`
          }
        }))

        // Make AI start the conversation automatically
      setTimeout(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({
            type: 'response.create'
          }))
        }
      }, 1500)

        startAudioStreaming(stream, ws)
      }

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data)
        console.log('📩', data.type)
        
        if (data.type === 'session.created' || data.type === 'session.updated') {
          setAiStatus(language === 'en' ? '✅ Ready - AI is listening...' : '✅ جاهز - الذكاء الاصطناعي يستمع...')
        } 
        else if (data.type === 'response.output_audio.delta') {
          const audioData = base64ToInt16Array(data.delta)
          audioQueueRef.current.push(audioData)
          

          if (!isPlayingRef.current && audioContext) {
            playAudioQueue(audioContext)
          }
        }
        else if (data.type === 'response.output_audio_transcript.delta') {
          setAiTranscript(prev => prev + (data.delta || ''))
        }
        else if (data.type === 'response.output_audio_transcript.done') {
          setAiTranscript(prev => {
            const fullTranscript = prev + '\n\n'
            
            console.log('Full transcript:', fullTranscript)
            
            // Try to extract JSON data from transcript
            const jsonMatch = fullTranscript.match(/\{[\s\S]*\}/)
            if (jsonMatch) {
              try {
                const extractedData = JSON.parse(jsonMatch[0])
                collectedDataRef.current = extractedData
                console.log('✅ Extracted structured data:', extractedData)
              } catch (e) {
                console.log('❌ Could not parse JSON, will extract from text instead')
              }
            } else {
              console.log('No JSON found in transcript, will extract from text')
            }
            
            return fullTranscript
          })
        }
        else if (data.type === 'response.done') {
          setAiStatus(language === 'en' ? '✅ AI finished speaking' : '✅ انتهى الذكاء الاصطناعي من التحدث')
        } 
        else if (data.type === 'error') {
          setAiStatus((language === 'en' ? 'Error: ' : 'خطأ: ') + data.error.message)
        } 
        else if (data.type === 'input_audio_buffer.speech_started') {
          setIsUserSpeaking(true)  // ADD THIS
          setAiStatus(language === 'en' ? 'Listening to you...' : 'يستمع إليك...')
        } 
        else if (data.type === 'input_audio_buffer.speech_stopped') {
          setIsUserSpeaking(false)  // ADD THIS
          setAiStatus(language === 'en' ? 'Processing...' : 'جاري المعالجة...')
        }
      }

      ws.onerror = (error) => {
        console.error('WebSocket error:', error)
        setAiStatus(language === 'en' ? 'Connection error' : 'خطأ في الاتصال')
      }

      ws.onclose = (event) => {
        setAiStatus(language === 'en' ? 'Connection closed' : 'تم إغلاق الاتصال')
        setIsAIConnected(false)
      }

    } catch (error: any) {
      setAiStatus((language === 'en' ? 'Error: ' : 'خطأ: ') + error.message)
      console.error(error)
    }
  }

  function base64ToInt16Array(base64: string): Int16Array {
    const binaryString = atob(base64)
    const bytes = new Uint8Array(binaryString.length)
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i)
    }
    return new Int16Array(bytes.buffer)
  }

  function playAudioQueue(audioContext: AudioContext) {
    if (audioQueueRef.current.length === 0) {
      isPlayingRef.current = false
      setIsAISpeaking(false)
      return
    }

    isPlayingRef.current = true
    setIsAISpeaking(true)
    
    const audioData = audioQueueRef.current.shift()!
    
    const float32Data = new Float32Array(audioData.length)
    for (let i = 0; i < audioData.length; i++) {
      float32Data[i] = audioData[i] / 32768.0
    }

    const audioBuffer = audioContext.createBuffer(1, float32Data.length, 24000)
    audioBuffer.getChannelData(0).set(float32Data)

    const source = audioContext.createBufferSource()
    source.buffer = audioBuffer
    source.connect(audioContext.destination)
    
    source.onended = () => {
      playAudioQueue(audioContext)
    }
    
    source.start()
  }

  function startAudioStreaming(stream: MediaStream, ws: WebSocket) {
    const audioContext = new AudioContext({ sampleRate: 24000 })
    const source = audioContext.createMediaStreamSource(stream)
    const processor = audioContext.createScriptProcessor(4096, 1, 1)
    
    source.connect(processor)
    processor.connect(audioContext.destination)
    
    processor.onaudioprocess = (e) => {
      if (ws.readyState === WebSocket.OPEN) {
        const inputData = e.inputBuffer.getChannelData(0)
        
        const pcm16 = new Int16Array(inputData.length)
        for (let i = 0; i < inputData.length; i++) {
          const s = Math.max(-1, Math.min(1, inputData[i]))
          pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF
        }
        
        const base64 = btoa(String.fromCharCode(...new Uint8Array(pcm16.buffer)))
        
        ws.send(JSON.stringify({
          type: 'input_audio_buffer.append',
          audio: base64
        }))
      }
    }
  }

  function stopAIAssistant() {
    if (wsRef.current) {
      wsRef.current.close()
    }
    if (audioContextRef.current) {
      audioContextRef.current.close()
    }
    audioQueueRef.current = []
    isPlayingRef.current = false
    setIsAISpeaking(false)
    setIsUserSpeaking(false)
    setIsAIConnected(false)
  }

  function applyAIData() {
  const data = collectedDataRef.current
  
  console.log('Applying AI data:', data)
  
  // If no data collected, try to parse from transcript
  if (!data || Object.keys(data).length === 0) {
    console.log('No structured data found, parsing transcript...')
    
    // Simple extraction from transcript
    const transcript = aiTranscript.toLowerCase()
    
    // Extract name (look for "name is" or "my name is")
    const nameMatch = aiTranscript.match(/(?:name is|i am|i'm)\s+([a-zA-Z\s]+?)(?:\.|,|and|my)/i)
    if (nameMatch) {
      setFullName(nameMatch[1].trim())
    }
    
    // Extract national ID (10 digits)
    const idMatch = aiTranscript.match(/\b(\d{10})\b/)
    if (idMatch) {
      setNationalId(idMatch[1])
    }
    
    // Extract age
    const ageMatch = aiTranscript.match(/(?:age is|i am|i'm)\s+(\d{1,3})\s*(?:years?|old)?/i)
    if (ageMatch) {
      setAge(ageMatch[1])
    }
    
    // Extract gender
    if (transcript.includes('male') && !transcript.includes('female')) {
      setGender('male')
    } else if (transcript.includes('female')) {
      setGender('female')
    }
    
    // Extract symptoms (last part of conversation usually)
    const symptomsMatch = aiTranscript.match(/symptoms?.*?:?\s*([^.]+\.)/i)
    if (symptomsMatch) {
      setSymptoms(symptomsMatch[1].trim())
    }
    
    alert(language === 'en' 
      ? 'Partial data extracted. Please review and complete the form.' 
      : 'تم استخراج البيانات الجزئية. يرجى المراجعة وإكمال النموذج.'
    )
  } else {
    // Use structured data if available
    if (data.name) setFullName(data.name)
    if (data.nationalId) setNationalId(data.nationalId)
    if (data.age) setAge(data.age.toString())
    if (data.gender) setGender(data.gender.toLowerCase())
    
    // Match doctor
    if (data.doctor && doctors.length > 0) {
      const matchedDoctor = doctors.find(d => 
        d.name.toLowerCase().includes(data.doctor.toLowerCase()) ||
        d.nameAr.includes(data.doctor) ||
        d.specialty.toLowerCase().includes(data.doctor.toLowerCase()) ||
        d.specialtyAr.includes(data.doctor)
      )
      if (matchedDoctor) {
        setSelectedDoctor(matchedDoctor.id.toString())
      }
    }
    
    // Match chronic diseases
    if (data.chronicDiseases && Array.isArray(data.chronicDiseases)) {
      if (data.chronicDiseases.length === 0 || 
          data.chronicDiseases.includes('none') || 
          data.chronicDiseases.includes('no')) {
        setNoDiseases(true)
        setSelectedChronicDiseases([])
      } else {
        const matched = chronicDiseasesOptions.filter(option => 
          data.chronicDiseases.some((disease: string) => 
            option.value.toLowerCase().includes(disease.toLowerCase()) ||
            disease.toLowerCase().includes(option.value.toLowerCase()) ||
            t(translations.patientForm[option.labelKey]).toLowerCase().includes(disease.toLowerCase())
          )
        )
        setSelectedChronicDiseases(matched)
        setNoDiseases(false)
      }
    }
    
    if (data.symptoms) setSymptoms(data.symptoms)
    
    alert(language === 'en' 
      ? 'Form filled! Please review and submit.' 
      : 'تم ملء النموذج! يرجى المراجعة والإرسال.'
    )
  }
  
  // Close dialog
  stopAIAssistant()
  setShowAIDialog(false)
}

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)

    const chronicDiseasesArray = noDiseases 
      ? [] 
      : selectedChronicDiseases.map(d => t(translations.patientForm[d.labelKey]))

    const formData = {
      doctorId: selectedDoctor,
      patientName: fullName,
      nationalId,
      age,
      gender,
      chronicDiseases: chronicDiseasesArray,
      symptoms
    }

    try {
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (data.success) {
        router.push(`/patient/success?reportId=${data.report.id}`)
      } else {
        alert(t(translations.patientForm.errorSubmitting) || 'Error: ' + data.error)
        setSubmitting(false)
      }
    } catch (error) {
      console.error('Error submitting form:', error)
      alert(t(translations.patientForm.errorSubmitting) || 'Failed to submit form. Please try again.')
      setSubmitting(false)
    }
  }

  return (
  
  <div className="min-h-screen flex items-center justify-center p-5 sm:p-8">
     {/* LOADING OVERLAY */}
    {submitting && (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
        <div className="bg-white rounded-lg p-8 max-w-sm w-full mx-4 text-center">
          <div className="mb-4">
            <svg className="animate-spin h-12 w-12 mx-auto text-blue-600" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {language === 'en' ? 'Generating Your Report...' : 'جاري إنشاء تقريرك...'}
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            {language === 'en' 
              ? 'This may take 10-15 seconds.' 
              : 'قد يستغرق هذا 10-15 ثانية.'
            }
          </p>
          
          {/* Progress bar */}
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div className="h-full bg-blue-600 rounded-full animate-pulse" style={{ width: '70%' }}></div>
          </div>
          
          <p className="text-xs text-gray-500 mt-4">
            {language === 'en' ? 'Please do not close this page' : 'يرجى عدم إغلاق هذه الصفحة'}
          </p>
        </div>
      </div>
    )}

  
      <div className="w-full max-w-[650px] bg-white rounded-[20px] shadow-2xl p-4 sm:p-7 my-4 sm:my-0">
  
        <div className="flex justify-end mb-4">
          <LanguageToggle />
        </div>

        <h1 className="text-xl sm:text-2xl font-semibold text-[#1a202c] text-center mb-1">
          {t(translations.patientForm.title)}
        </h1>
        <p className="text-center text-[#718096] text-xs sm:text-sm mb-4 sm:mb-5">
          {t(translations.patientForm.subtitle)}
        </p>

        {/* AI ASSISTANT BUTTON */}
        <div className="mb-6 flex flex-col items-center">
          <Button
            type="button"
            onClick={startAIAssistant}
            className="bg-gradient-to-br from-[#4299e1] to-[#3182ce] hover:from-[#3182ce] hover:to-[#2c6cb5] text-white px-6 py-2.5"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"/>
            </svg>
            {language === 'en' ? 'AI Assistant - Fill Form by Voice' : 'المساعد الذكي - املأ النموذج بالصوت'}
          </Button>
          <p className="text-xs text-gray-500 text-center mt-2">
            {language === 'en' 
              ? 'Or fill the form manually below' 
              : 'أو املأ النموذج يدوياً أدناه'
            }
          </p>
        </div>

        {/* AI ASSISTANT DIALOG */}
        <Dialog open={showAIDialog} onOpenChange={(open) => {
          if (!open) {
            stopAIAssistant()
          }
          setShowAIDialog(open)
        }}>
          <DialogContent className="sm:max-w-[450px]">
            <DialogHeader>
              <DialogTitle className="text-center">
                {language === 'en' ? 'AI Voice Assistant' : 'المساعد الصوتي الذكي'}
              </DialogTitle>
              <DialogDescription className="text-center">
                {language === 'en' 
                  ? 'Speak naturally - I will fill the form for you' 
                  : 'تحدث بشكل طبيعي - سأملأ النموذج لك'
                }
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col items-center justify-center py-8 space-y-6">
              
              {/* Animated AI Orb */}
              <div className="relative flex items-center justify-center">
                {/* Outer pulse ring - when AI speaks */}
                {isAISpeaking && (
                  <>
                    <div className="absolute w-40 h-40 rounded-full bg-blue-400 opacity-20 animate-ping"></div>
                    <div className="absolute w-32 h-32 rounded-full bg-blue-500 opacity-30 animate-pulse"></div>
                  </>
                )}
                
                {/* Outer pulse ring - when user speaks */}
                {isUserSpeaking && !isAISpeaking && (
                  <>
                    <div className="absolute w-40 h-40 rounded-full bg-green-400 opacity-20 animate-ping"></div>
                    <div className="absolute w-32 h-32 rounded-full bg-green-500 opacity-30 animate-pulse"></div>
                  </>
                )}

                {/* Main orb */}
                <div className={`
                  relative w-28 h-28 rounded-full flex items-center justify-center
                  transition-all duration-500 shadow-2xl
                  ${isAISpeaking 
                    ? 'bg-gradient-to-br from-blue-400 via-blue-500 to-indigo-600 scale-110' 
                    : isUserSpeaking
                    ? 'bg-gradient-to-br from-green-400 via-green-500 to-emerald-600 scale-105'
                    : isAIConnected
                    ? 'bg-gradient-to-br from-blue-300 via-blue-400 to-blue-500'
                    : 'bg-gradient-to-br from-gray-300 to-gray-400'
                  }
                `}>
                  {/* Inner glow */}
                  <div className={`
                    absolute inset-2 rounded-full 
                    ${isAISpeaking || isUserSpeaking 
                      ? 'bg-white/30 animate-pulse' 
                      : 'bg-white/20'
                    }
                  `}></div>
                  
                  {/* Sound waves animation when AI speaks */}
                  {isAISpeaking && (
                    <div className="flex items-center gap-1 z-10">
                      <div className="w-1.5 bg-white rounded-full animate-pulse" style={{ height: '20px', animationDelay: '0ms', animationDuration: '600ms' }}></div>
                      <div className="w-1.5 bg-white rounded-full animate-pulse" style={{ height: '32px', animationDelay: '150ms', animationDuration: '600ms' }}></div>
                      <div className="w-1.5 bg-white rounded-full animate-pulse" style={{ height: '24px', animationDelay: '300ms', animationDuration: '600ms' }}></div>
                      <div className="w-1.5 bg-white rounded-full animate-pulse" style={{ height: '36px', animationDelay: '450ms', animationDuration: '600ms' }}></div>
                      <div className="w-1.5 bg-white rounded-full animate-pulse" style={{ height: '20px', animationDelay: '600ms', animationDuration: '600ms' }}></div>
                    </div>
                  )}

                  {/* Microphone icon when user speaks */}
                  {isUserSpeaking && !isAISpeaking && (
                    <svg className="w-12 h-12 text-white z-10 animate-pulse" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
                      <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
                    </svg>
                  )}

                  {/* Default AI icon when idle */}
                  {!isAISpeaking && !isUserSpeaking && (
                    <svg className="w-12 h-12 text-white z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z"/>
                    </svg>
                  )}
                </div>
              </div>

              {/* Status text */}
              <div className="text-center min-h-[40px] flex flex-col items-center justify-center">
                <p className="text-lg font-semibold text-gray-800">
                  {isAISpeaking 
                    ? (language === 'en' ? 'AI is speaking...' : 'الذكاء الاصطناعي يتحدث...')
                    : isUserSpeaking
                    ? (language === 'en' ? 'I\'m listening...' : 'أستمع إليك...')
                    : isAIConnected
                    ? (language === 'en' ? 'Ready' : 'جاهز')
                    : (language === 'en' ? 'Connecting...' : 'جاري الاتصال...')
                  }
                </p>
              </div>

              {/* Connection indicator dots */}
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isAIConnected ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                <span className="text-xs text-gray-500">
                  {isAIConnected 
                    ? (language === 'en' ? 'Connected' : 'متصل')
                    : (language === 'en' ? 'Disconnected' : 'غير متصل')
                  }
                </span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2 mt-4">
              {isAIConnected && (
                <Button
                  onClick={applyAIData}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  {language === 'en' ? 'Apply to Form' : 'تطبيق على النموذج'}
                </Button>
              )}
              <Button
                onClick={() => {
                  stopAIAssistant()
                  setShowAIDialog(false)
                }}
                variant="outline"
                className="flex-1"
              >
                {language === 'en' ? 'End Conversation' : 'إنهاء المحادثة'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">

          {/* PATIENT NAME */}
          <div className="space-y-2">
            <Label htmlFor="patientName" className="flex items-center gap-2">
              <svg className="w-4 h-4 text-[#4299e1]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
              </svg>
              {t(translations.patientForm.patientName)}
            </Label>
            <Input
              id="patientName"
              type="text"
              placeholder={t(translations.patientForm.patientNamePlaceholder)}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              disabled={submitting}
            />
          </div>

          {/* NATIONAL ID */}
          <div className="space-y-2">
            <Label htmlFor="nationalId" className="flex items-center gap-2">
              <svg className="w-4 h-4 text-[#4299e1]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"/>
              </svg>
              {t(translations.patientForm.nationalId)}
            </Label>
            <Input
              id="nationalId"
              type="text"
              placeholder={t(translations.patientForm.nationalIdPlaceholder)}
              value={nationalId}
              onChange={(e) => setNationalId(e.target.value)}
              required
              disabled={submitting}
            />
          </div>

          {/* SELECT DOCTOR */}
          <div className="space-y-2">
            <Label htmlFor="doctor" className="flex items-center gap-2">
              <svg className="w-4 h-4 text-[#4299e1]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/>
              </svg>
              {t(translations.patientForm.selectDoctor)}
            </Label>
            
            <Select 
              value={selectedDoctor} 
              onValueChange={setSelectedDoctor}
              disabled={loadingDoctors || submitting}
              required
            >
              <SelectTrigger id="doctor" className="w-full" dir={language === 'ar' ? 'rtl' : 'ltr'}>
                <SelectValue placeholder={
                  loadingDoctors 
                    ? (language === 'en' ? 'Loading doctors...' : 'جاري تحميل الأطباء...')
                    : t(translations.patientForm.selectDoctorPlaceholder)
                } />
              </SelectTrigger>
              <SelectContent dir={language === 'ar' ? 'rtl' : 'ltr'} position="popper" className="w-full">
                {Object.entries(doctorsBySpecialty).map(([specialty, doctorList], index) => (
                  <div key={specialty}>
                    <SelectGroup>
                      <SelectLabel>
                        {language === 'en' 
                          ? specialty 
                          : (doctorList[0]?.specialtyAr || specialty)
                        }
                      </SelectLabel>
                      {doctorList.map((doctor) => (
                        <SelectItem key={doctor.id} value={doctor.id.toString()}>
                          {language === 'en' ? doctor.name : doctor.nameAr}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                    {index < Object.keys(doctorsBySpecialty).length - 1 && <SelectSeparator />}
                  </div>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* GENDER */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-[#2d3748]">
              {t(translations.patientForm.gender)}
            </Label>
            
            <RadioGroup 
              value={gender} 
              onValueChange={setGender}
              dir={language === 'ar' ? 'rtl' : 'ltr'}
              className="flex gap-6"
              disabled={submitting}
              required
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem value="male" id="male" />
                <Label 
                  htmlFor="male" 
                  className="text-sm font-normal cursor-pointer"
                >
                  {t(translations.patientForm.male)}
                </Label>
              </div>
              
              <div className="flex items-center gap-2">
                <RadioGroupItem value="female" id="female" />
                <Label 
                  htmlFor="female" 
                  className="text-sm font-normal cursor-pointer"
                >
                  {t(translations.patientForm.female)}
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* AGE */}
          <div className="space-y-2">
            <Label htmlFor="age" className="text-sm font-medium text-[#2d3748]">
              {t(translations.patientForm.age)}
            </Label>
            
            <Select 
              value={age} 
              onValueChange={setAge}
              disabled={submitting}
              required
            >
              <SelectTrigger 
                id="age" 
                className="w-full" 
                dir={language === 'ar' ? 'rtl' : 'ltr'}
              >
                <SelectValue placeholder={t(translations.patientForm.selectAge)} />
              </SelectTrigger>
              <SelectContent 
                dir={language === 'ar' ? 'rtl' : 'ltr'}
                className="w-[var(--radix-select-trigger-width)] max-h-[200px]"
              >
                <SelectGroup>
                  {Array.from({ length: 100 }, (_, i) => i + 1).map((num) => (
                    <SelectItem key={num} value={num.toString()}>
                      {num}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          {/* CHRONIC DISEASES */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-sm font-medium text-[#2d3748]">
              <svg className="w-4 h-4 text-[#4299e1]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
              </svg>
              {t(translations.patientForm.chronicDiseases)}
            </Label>
            
            <Combobox
            multiple
            items={chronicDiseasesOptions}
            value={selectedChronicDiseases}
            onValueChange={setSelectedChronicDiseases}
            itemToStringValue={(item) => {
              const en = translations.patientForm[item.labelKey].en
              const ar = translations.patientForm[item.labelKey].ar
              return `${en} ${ar}`.toLowerCase()
            }}
            disabled={noDiseases || submitting}
            >
              <ComboboxChips className="w-full">
                <ComboboxValue>
                  {(values) => (
                    <>
                      {values.map((disease: typeof chronicDiseasesOptions[0]) => (
                        <ComboboxChip key={disease.value}>
                          {t(translations.patientForm[disease.labelKey])}
                        </ComboboxChip>
                      ))}
                      <ComboboxChipsInput 
                        placeholder={selectedChronicDiseases.length === 0 ? t(translations.patientForm.selectChronicDisease) : ''}
                        dir={language === 'ar' ? 'rtl' : 'ltr'}
                      />
                    </>
                  )}
                </ComboboxValue>
              </ComboboxChips>
              <ComboboxContent dir={language === 'ar' ? 'rtl' : 'ltr'}>
                <ComboboxEmpty>
                  {language === 'en' ? 'No diseases found.' : 'لم يتم العثور على أمراض.'}
                </ComboboxEmpty>
                <ComboboxList>
                  {(disease) => (
                    <ComboboxItem key={disease.value} value={disease}>
                      {t(translations.patientForm[disease.labelKey])}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>

            <div className="flex items-center gap-2 p-2 bg-[#f7fafc] rounded-md">
              <Checkbox
                id="no-diseases"
                checked={noDiseases}
                onCheckedChange={(checked) => {
                  setNoDiseases(checked as boolean)
                  if (checked) setSelectedChronicDiseases([])
                }}
                disabled={submitting}
              />
              <Label 
                htmlFor="no-diseases" 
                className="text-sm text-[#4a5568] font-normal cursor-pointer"
              >
                {t(translations.patientForm.noDiseases)}
              </Label>
            </div>
          </div>

          {/* SYMPTOMS */}
          <div className="space-y-2">
            <Label htmlFor="symptoms" className="flex items-center gap-2 text-sm font-medium text-[#2d3748]">
              <svg className="w-4 h-4 text-[#4299e1]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
              </svg>
              {t(translations.patientForm.symptoms)}
            </Label>
            
            <div className="relative">
              <Textarea
                id="symptoms"
                placeholder={t(translations.patientForm.symptomsPlaceholder)}
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                dir={language === 'ar' ? 'rtl' : 'ltr'}
                className="min-h-[100px] resize-y pr-12"
                required
                disabled={submitting}
              />
              
              <button
                type="button"
                onClick={toggleSpeechRecognition}
                disabled={submitting}
                className={`absolute ${language === 'ar' ? 'left-3' : 'right-3'} top-3 p-2 rounded-full transition-all ${
                  isListening 
                    ? 'bg-red-500 text-white animate-pulse' 
                    : 'bg-blue-100 text-blue-600 hover:bg-blue-200'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
                title={language === 'en' ? 'Voice input' : 'إدخال صوتي'}
              >
                {isListening ? (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <rect x="6" y="4" width="4" height="16" />
                    <rect x="14" y="4" width="4" height="16" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"/>
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* SUBMIT BUTTON */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 sm:py-3 bg-gradient-to-br from-[#4299e1] to-[#3182ce] text-white rounded-[10px] font-semibold text-sm sm:text-base shadow-[0_4px_12px_rgba(66,153,225,0.3)] hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(66,153,225,0.4)] active:translate-y-0 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {submitting 
              ? (language === 'en' ? 'Submitting...' : 'جاري الإرسال...')
              : t(translations.patientForm.submit)
            }
          </button>

        </form>
      </div>
    </div>
  )
}