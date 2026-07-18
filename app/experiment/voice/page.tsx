'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'

export default function VoiceExperiment() {
  const [isConnected, setIsConnected] = useState(false)
  const [status, setStatus] = useState('Not connected')
  const [transcript, setTranscript] = useState('')
  const wsRef = useRef<WebSocket | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const audioQueueRef = useRef<Int16Array[]>([])
  const isPlayingRef = useRef(false)

  async function startVoiceSession() {
    setStatus('Requesting microphone access...')
    
    try {
      // Get microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          channelCount: 1,
          sampleRate: 24000,
        } 
      })
      
      setStatus('Microphone granted. Connecting to OpenAI...')

      // Create AudioContext for playback
      const audioContext = new AudioContext({ sampleRate: 24000 })
      audioContextRef.current = audioContext

      // Create WebSocket connection
      const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY
      if (!apiKey) {
        setStatus('❌ Error: API key not found')
        return
      }

      const ws = new WebSocket(
        `wss://api.openai.com/v1/realtime?model=gpt-realtime`,
        ['realtime', `openai-insecure-api-key.${apiKey}`]
      )

      wsRef.current = ws

      ws.onopen = () => {
        setStatus('✅ Connected! Configuring session...')
        setIsConnected(true)
        console.log('WebSocket opened')

        // Send initial configuration
        ws.send(JSON.stringify({
          type: 'session.update',
          session: {
            type: 'realtime',
            model: 'gpt-realtime',
            audio: {
              output: { 
                voice: 'alloy',
                
              }
            },
            instructions: 'You are a helpful medical assistant. Always respond in English. Keep responses brief and conversational. Never use Spanish or any other language.'
          }
        }))

        setStatus('✅ Session configured. Say something!')
        
        // Start streaming audio
        startAudioStreaming(stream, ws)
      }

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data)
        console.log('📩 Received:', data.type)
        
        if (data.type === 'session.created' || data.type === 'session.updated') {
          setStatus('✅ Session ready - speak now!')
        } 
        else if (data.type === 'response.output_audio.delta') {
          // Decode base64 audio and add to queue
          const audioData = base64ToInt16Array(data.delta)
          audioQueueRef.current.push(audioData)
          
          // Start playing if not already playing
          if (!isPlayingRef.current && audioContext) {
            playAudioQueue(audioContext)
          }
        }
        else if (data.type === 'response.output_audio_transcript.delta') {
          setTranscript(prev => prev + (data.delta || ''))
        }
        else if (data.type === 'response.output_audio_transcript.done') {
          setTranscript(prev => prev + '\n\n')
        }
        else if (data.type === 'response.done') {
          setStatus('✅ AI finished speaking')
        } 
        else if (data.type === 'error') {
          setStatus('❌ Error: ' + data.error.message)
          console.error('Error details:', data.error)
        } 
        else if (data.type === 'input_audio_buffer.speech_started') {
          setStatus('🎤 You are speaking...')
        } 
        else if (data.type === 'input_audio_buffer.speech_stopped') {
          setStatus('🤖 AI is thinking...')
        }
      }

      ws.onerror = (error) => {
        console.error('WebSocket error:', error)
        setStatus('❌ Connection error')
      }

      ws.onclose = (event) => {
        console.log('WebSocket closed:', event.code, event.reason)
        setStatus('Connection closed: ' + (event.reason || 'Unknown reason'))
        setIsConnected(false)
      }

    } catch (error: any) {
      setStatus('❌ Error: ' + error.message)
      console.error(error)
    }
  }

  // Convert base64 to Int16Array
  function base64ToInt16Array(base64: string): Int16Array {
    const binaryString = atob(base64)
    const bytes = new Uint8Array(binaryString.length)
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i)
    }
    return new Int16Array(bytes.buffer)
  }

  // Play audio queue
  function playAudioQueue(audioContext: AudioContext) {
    if (audioQueueRef.current.length === 0) {
      isPlayingRef.current = false
      return
    }

    isPlayingRef.current = true
    const audioData = audioQueueRef.current.shift()!
    
    // Convert Int16 to Float32
    const float32Data = new Float32Array(audioData.length)
    for (let i = 0; i < audioData.length; i++) {
      float32Data[i] = audioData[i] / 32768.0
    }

    // Create audio buffer
    const audioBuffer = audioContext.createBuffer(1, float32Data.length, 24000)
    audioBuffer.getChannelData(0).set(float32Data)

    // Create source and play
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
        
        // Convert Float32Array to Int16Array (PCM16)
        const pcm16 = new Int16Array(inputData.length)
        for (let i = 0; i < inputData.length; i++) {
          const s = Math.max(-1, Math.min(1, inputData[i]))
          pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF
        }
        
        // Convert to base64
        const base64 = btoa(String.fromCharCode(...new Uint8Array(pcm16.buffer)))
        
        // Send audio
        ws.send(JSON.stringify({
          type: 'input_audio_buffer.append',
          audio: base64
        }))
      }
    }
  }

  function stopVoiceSession() {
    if (wsRef.current) {
      wsRef.current.close()
    }
    if (audioContextRef.current) {
      audioContextRef.current.close()
    }
    audioQueueRef.current = []
    isPlayingRef.current = false
    setIsConnected(false)
    setStatus('Disconnected')
  }

  return (
    <div className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow">
        <h1 className="text-2xl font-bold mb-4">GPT Realtime Voice Experiment</h1>
        
        <div className="mb-6 p-4 bg-gray-100 rounded">
          <p className="font-semibold">Status:</p>
          <p className="text-gray-600">{status}</p>
        </div>

        {transcript && (
          <div className="mb-6 p-4 bg-blue-50 rounded border border-blue-200">
            <p className="font-semibold mb-2">AI Transcript:</p>
            <p className="text-gray-800 whitespace-pre-wrap">{transcript}</p>
          </div>
        )}

        <div className="flex gap-4">
          <Button 
            onClick={startVoiceSession}
            disabled={isConnected}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isConnected ? '🎤 Listening...' : 'Start Voice Session'}
          </Button>

          {isConnected && (
            <Button 
              onClick={stopVoiceSession}
              variant="destructive"
            >
              Stop Session
            </Button>
          )}
        </div>

        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded">
          <p className="text-sm text-yellow-800">
            ⚠️ Experimental. Speak clearly. AI will respond with voice + text.
          </p>
          <p className="text-sm text-yellow-800 mt-2">
            💰 Cost: ~$0.06/min input + $0.24/min output
          </p>
        </div>
      </div>
    </div>
  )
}