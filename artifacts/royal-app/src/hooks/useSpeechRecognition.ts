import { useState, useRef, useCallback } from 'react'

const LANG_CODES: Record<string, string> = {
  american:   'en-US',
  british:    'en-GB',
  australian: 'en-AU',
  irish:      'en-IE',
  canadian:   'en-CA',
}

export function useSpeechRecognition(accent: string = 'american') {
  const [isListening, setIsListening]   = useState(false)
  const [transcript, setTranscript]     = useState('')
  const [error, setError]               = useState<string | null>(null)
  const recognitionRef = useRef<any>(null)

  const isSupported = typeof window !== 'undefined' &&
    !!(window as any).SpeechRecognition || !!(window as any).webkitSpeechRecognition

  const startListening = useCallback(() => {
    const SR =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition

    if (!SR) {
      setError('Seu navegador não suporta reconhecimento de voz. Use Chrome ou Edge.')
      return
    }

    const recognition = new SR()
    recognition.lang = LANG_CODES[accent] || 'en-US'
    recognition.continuous = false
    recognition.interimResults = true
    recognition.maxAlternatives = 1

    recognition.onstart = () => {
      setIsListening(true)
      setTranscript('')
      setError(null)
    }

    recognition.onresult = (event: any) => {
      let interimTranscript = ''
      let finalTranscript = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript
        if (event.results[i].isFinal) finalTranscript += t
        else interimTranscript += t
      }
      setTranscript(finalTranscript || interimTranscript)
    }

    recognition.onerror = (event: any) => {
      setError(
        event.error === 'not-allowed'
          ? 'Permissão de microfone negada. Clique no cadeado no navegador e permita o microfone.'
          : event.error === 'no-speech'
          ? 'Não consegui ouvir. Tente falar mais perto do microfone.'
          : `Erro: ${event.error}. Tente novamente.`
      )
      setIsListening(false)
    }

    recognition.onend = () => setIsListening(false)

    recognitionRef.current = recognition
    recognition.start()
  }, [accent])

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop()
    setIsListening(false)
  }, [])

  const resetTranscript = useCallback(() => {
    setTranscript('')
    setError(null)
  }, [])

  return {
    isListening,
    transcript,
    error,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
  }
}
