import { useState, useCallback, useRef } from 'react';

// Voice ID map for ElevenLabs
const VOICE_IDS: Record<string, string> = {
  american: "EXAVITQu4vr4xnSDxMaL",
  british: "onwK4e9ZLuTAKqWW03F9",
  australian: "N2lVS1w4EtoT3dr4eOWO",
  irish: "XB0fDUnXU5powFXDhCwa",
  canadian: "pNInz6obpgDQGcFmaJgB",
};

const SPEECH_LANG_MAP: Record<string, string> = {
  american: "en-US",
  british: "en-GB",
  australian: "en-AU",
  irish: "en-IE",
  canadian: "en-CA",
};

export function useVoice(defaultAccent?: string) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasApiKey] = useState(() => !!import.meta.env.VITE_ELEVENLABS_API_KEY);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const stopAudio = useCallback(() => {
    if (audioRef.current) { 
      audioRef.current.pause(); 
      audioRef.current = null; 
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
  }, []);

  const playAudio = useCallback(async (text: string, accent?: string) => {
    stopAudio();
    const usedAccent = (accent || defaultAccent || 'american').toLowerCase();
    setIsPlaying(true);

    if (hasApiKey) {
      try {
        const voiceId = VOICE_IDS[usedAccent] || VOICE_IDS.american;
        const resp = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'xi-api-key': import.meta.env.VITE_ELEVENLABS_API_KEY,
          },
          body: JSON.stringify({ 
            text, 
            model_id: 'eleven_monolingual_v1', 
            voice_settings: { stability: 0.5, similarity_boost: 0.75 } 
          }),
        });
        if (!resp.ok) throw new Error('ElevenLabs API error');
        const blob = await resp.blob();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audioRef.current = audio;
        audio.onended = () => { setIsPlaying(false); URL.revokeObjectURL(url); };
        audio.onerror = () => { setIsPlaying(false); };
        await audio.play();
        return;
      } catch (e) {
        // fall through to speechSynthesis
        console.error("ElevenLabs fallback", e);
      }
    }

    // Fallback: Web Speech API
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = SPEECH_LANG_MAP[usedAccent] || 'en-US';
      utterance.rate = 0.9;
      utteranceRef.current = utterance;
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);
      window.speechSynthesis.speak(utterance);
    } else {
      setIsPlaying(false);
    }
  }, [hasApiKey, defaultAccent, stopAudio]);

  return { playAudio, isPlaying, stopAudio, hasApiKey };
}
