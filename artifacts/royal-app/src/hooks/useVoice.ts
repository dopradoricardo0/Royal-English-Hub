import { useState, useRef, useCallback } from 'react'

const VOICE_IDS: Record<string, string> = {
  american:   'EXAVITQu4vr4xnSDxMaL',
  british:    'onwK4e9ZLuTAKqWW03F9',
  australian: 'N2lVS1w4EtoT3dr4eOWO',
  irish:      'XB0fDUnXU5powFXDhCwa',
  canadian:   'pNInz6obpgDQGcFmaJgB',
}

const LANG_CODES: Record<string, string> = {
  american: 'en-US', british: 'en-GB',
  australian: 'en-AU', irish: 'en-IE', canadian: 'en-CA',
}

export function useVoice(accent: string = 'american') {
  const [isPlaying, setIsPlaying] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const apiKey = import.meta.env.VITE_ELEVENLABS_API_KEY
  const hasApiKey = !!(apiKey && apiKey !== 'your_elevenlabs_key')

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel()
    }
    setIsPlaying(false)
  }, [])

  const playAudio = useCallback(async (text: string, slow: boolean = false) => {
    stopAudio()
    setIsPlaying(true)

    const usedAccent = accent || 'american'

    if (hasApiKey) {
      try {
        const voiceId = VOICE_IDS[usedAccent] || VOICE_IDS.american
        const response = await fetch(
          `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'xi-api-key': apiKey,
            },
            body: JSON.stringify({
              text,
              model_id: 'eleven_monolingual_v1',
              voice_settings: {
                stability: slow ? 0.8 : 0.5,
                similarity_boost: slow ? 0.6 : 0.75,
              },
            }),
          }
        )
        if (response.ok) {
          const blob = await response.blob()
          const url = URL.createObjectURL(blob)
          const audio = new Audio(url)
          audioRef.current = audio
          audio.onended = () => { setIsPlaying(false); URL.revokeObjectURL(url) }
          audio.onerror = () => setIsPlaying(false)
          await audio.play()
          return
        }
      } catch (e) {
        console.warn('ElevenLabs failed, using Web Speech fallback')
      }
    }

    // Fallback: Web Speech API
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = LANG_CODES[usedAccent] || 'en-US'
      utterance.rate = slow ? 0.75 : 0.95
      utterance.onend = () => setIsPlaying(false)
      utterance.onerror = () => setIsPlaying(false)
      window.speechSynthesis.speak(utterance)
    } else {
      setIsPlaying(false)
    }
  }, [accent, hasApiKey, stopAudio])

  // `speak` is an alias for `playAudio` for backwards compatibility
  const speak = playAudio

  return { playAudio, speak, stopAudio, isPlaying, hasApiKey }
}
