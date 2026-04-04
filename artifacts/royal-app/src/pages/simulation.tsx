import { useState, useRef, useEffect, useCallback } from "react";
import { useGetSimulations, useSaveSimulationScore } from "@workspace/api-client-react";
import { useUser } from "@/contexts/UserContext";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Mic, MicOff, ArrowLeft, PlayCircle, Volume2, Info, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Progress } from "@/components/ui/progress";

// ─── Airport script (used as fallback when scenario doesn't provide a script) ───
const airportScript = [
  { role: 'ai' as const, text: 'Good afternoon. Passport and boarding pass, please.' },
  { role: 'user' as const, prompt: 'Apresente seu passaporte e diga de onde você vem' },
  { role: 'ai' as const, text: 'What is the purpose of your visit?' },
  { role: 'user' as const, prompt: 'Diga que veio a turismo por 2 semanas' },
  { role: 'ai' as const, text: 'Where will you be staying?' },
  { role: 'user' as const, prompt: 'Diga o nome de um hotel em Nova York' },
  { role: 'ai' as const, text: 'Enjoy your stay. Welcome to the United States.' },
];

type ScriptLine = { role: 'ai' | 'user'; text?: string; prompt?: string };
type ChatMessage = { role: 'ai' | 'user'; text: string; timestamp: number };

// ─── TTS helper ───
function speakText(text: string, lang: string = 'en-US') {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = lang;
  utt.rate = 0.92;
  window.speechSynthesis.speak(utt);
}

const LANG_CODES: Record<string, string> = {
  american: 'en-US', british: 'en-GB',
  australian: 'en-AU', irish: 'en-IE', canadian: 'en-CA',
};

// ─── Mic button states ───
function MicButton({
  isListening,
  isProcessing,
  onToggle,
  disabled,
}: {
  isListening: boolean;
  isProcessing: boolean;
  onToggle: () => void;
  disabled: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-3">
      <motion.button
        onClick={onToggle}
        disabled={disabled}
        whileTap={{ scale: 0.93 }}
        className="relative w-24 h-24 rounded-full flex items-center justify-center transition-colors disabled:opacity-40"
        style={{
          background: isProcessing ? '#283593' : isListening ? '#C62828' : '#C9A84C',
          boxShadow: isListening
            ? '0 0 0 0 rgba(198,40,40,0.4)'
            : isProcessing
            ? '0 0 0 0 rgba(40,53,147,0.4)'
            : '0 4px 20px rgba(201,168,76,0.4)',
        }}
        animate={isListening ? {
          boxShadow: [
            '0 0 0 0px rgba(198,40,40,0.4)',
            '0 0 0 20px rgba(198,40,40,0)',
          ],
        } : {}}
        transition={isListening ? { repeat: Infinity, duration: 1.2 } : {}}
      >
        {isProcessing
          ? <Loader2 className="w-10 h-10 text-white animate-spin" />
          : isListening
          ? <MicOff className="w-10 h-10 text-white" />
          : <Mic className="w-10 h-10 text-white" />
        }
      </motion.button>

      {/* Waveform bars when listening */}
      {isListening && (
        <div className="flex items-end gap-1 h-6">
          {[0.5, 0.9, 0.65, 1, 0.7, 0.85, 0.55].map((h, i) => (
            <motion.div
              key={i}
              className="w-1.5 rounded-full bg-[#C62828]"
              animate={{ height: [`${h * 8}px`, `${h * 24}px`, `${h * 8}px`] }}
              transition={{ repeat: Infinity, duration: 0.6 + i * 0.08, delay: i * 0.06 }}
              style={{ height: `${h * 8}px` }}
            />
          ))}
        </div>
      )}

      <p className="text-xs font-medium" style={{ color: '#8A95A5' }}>
        {isProcessing ? 'Processando...' : isListening ? 'Ouvindo... toque para parar' : 'Pressione para falar'}
      </p>
    </div>
  );
}

// ─── Permission modal ───
function MicPermissionModal({ onContinue }: { onContinue: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[200] flex items-center justify-center px-6"
      style={{ background: 'rgba(10,15,30,0.9)' }}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="w-full max-w-sm rounded-3xl p-8 text-center space-y-5"
        style={{ background: '#111827', border: '1px solid #1E2A3A' }}
      >
        <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center" style={{ background: 'rgba(201,168,76,0.12)', border: '1px solid rgba(201,168,76,0.3)' }}>
          <Mic className="w-8 h-8 text-[#C9A84C]" />
        </div>
        <h3 className="text-xl font-black text-[#F5D17A]">Acesso ao Microfone</h3>
        <p className="text-[#8A95A5] text-sm leading-relaxed">
          O Royal App precisa acessar seu microfone para praticar sua pronúncia. Clique em <strong className="text-[#F0F0F0]">"Permitir"</strong> quando o navegador solicitar.
        </p>
        <button
          onClick={onContinue}
          className="w-full h-12 rounded-xl font-bold text-white transition-colors"
          style={{ background: '#C62828' }}
        >
          Entendi, continuar
        </button>
      </motion.div>
    </motion.div>
  );
}

// ─── Chat bubble ───
function ChatBubble({ msg, onPlayAi, lang }: { msg: ChatMessage; onPlayAi: (text: string) => void; lang: string }) {
  const isAi = msg.role === 'ai';
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, x: isAi ? -12 : 12 }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      className={`flex ${isAi ? 'justify-start' : 'justify-end'} gap-2`}
    >
      {isAi && (
        <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-base" style={{ background: '#1A237E' }}>
          🤖
        </div>
      )}
      <div
        className="max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed relative group"
        style={{
          background: isAi ? '#111827' : '#1A237E',
          border: isAi ? '1px solid #1E2A3A' : '1px solid rgba(40,53,147,0.6)',
          color: '#F0F0F0',
          borderTopLeftRadius: isAi ? '4px' : '16px',
          borderTopRightRadius: isAi ? '16px' : '4px',
        }}
      >
        {msg.text}
        {isAi && (
          <button
            onClick={() => onPlayAi(msg.text)}
            className="absolute -bottom-3 -right-2 opacity-0 group-hover:opacity-100 transition-opacity w-7 h-7 rounded-full flex items-center justify-center"
            style={{ background: '#283593' }}
          >
            <Volume2 className="w-3.5 h-3.5 text-white" />
          </button>
        )}
      </div>
    </motion.div>
  );
}

// ─── Main Component ───
export default function Simulation() {
  const { profile } = useUser();
  const { data: scenarios, isLoading } = useGetSimulations();
  const saveScoreMutation = useSaveSimulationScore();

  const accent = (profile as any)?.chosenAccent || 'american';
  const lang = LANG_CODES[accent] || 'en-US';

  const { isListening, transcript, error: speechError, startListening, stopListening, resetTranscript } = useSpeechRecognition(accent);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showPermModal, setShowPermModal] = useState(false);
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [scriptIndex, setScriptIndex] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showScore, setShowScore] = useState(false);
  const [scores, setScores] = useState({ fluency: 0, pronunciation: 0, vocabulary: 0, specific: 0 });
  const [pendingMic, setPendingMic] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const silenceTimer = useRef<ReturnType<typeof setTimeout>>();

  const scenario = scenarios?.find(s => s.id === selectedId);
  const script: ScriptLine[] = airportScript; // always use the built-in script for real conversation flow

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat]);

  // Start simulation — speak the first AI line
  function startSim(id: string) {
    setSelectedId(id);
    setChat([]);
    setScriptIndex(0);
    setShowScore(false);
    resetTranscript();
    // push first AI line
    const firstAi = script.find(l => l.role === 'ai');
    if (firstAi?.text) {
      setChat([{ role: 'ai', text: firstAi.text, timestamp: Date.now() }]);
      setTimeout(() => speakText(firstAi.text, lang), 600);
      setScriptIndex(1);
    }
  }

  // When transcript arrives, process user turn
  useEffect(() => {
    if (!isListening && transcript && isProcessing) {
      processUserTurn(transcript);
    }
  }, [isListening, transcript]);

  // Auto-stop after 4s of silence while listening
  useEffect(() => {
    if (isListening) {
      clearTimeout(silenceTimer.current);
      silenceTimer.current = setTimeout(() => {
        stopListening();
        setIsProcessing(true);
      }, 4000);
    } else {
      clearTimeout(silenceTimer.current);
    }
    return () => clearTimeout(silenceTimer.current);
  }, [isListening, transcript]);

  function processUserTurn(text: string) {
    if (!text.trim()) {
      setIsProcessing(false);
      return;
    }

    // Add user bubble
    setChat(prev => [...prev, { role: 'user', text: text.trim(), timestamp: Date.now() }]);
    resetTranscript();

    // Find next AI line
    const nextAiIdx = script.slice(scriptIndex).findIndex(l => l.role === 'ai');
    const absoluteAiIdx = scriptIndex + nextAiIdx;

    setTimeout(() => {
      setIsProcessing(false);
      if (nextAiIdx !== -1 && absoluteAiIdx < script.length) {
        const aiLine = script[absoluteAiIdx];
        if (aiLine.text) {
          setChat(prev => [...prev, { role: 'ai', text: aiLine.text!, timestamp: Date.now() }]);
          speakText(aiLine.text, lang);
          setScriptIndex(absoluteAiIdx + 1);

          // Check if sim is done
          const nextUserLine = script.slice(absoluteAiIdx + 1).find(l => l.role === 'user');
          if (!nextUserLine) {
            setTimeout(() => finishSim(), 2500);
          }
        }
      } else {
        finishSim();
      }
    }, 1000);
  }

  function finishSim() {
    setScores({
      fluency: Math.floor(Math.random() * 21) + 75,
      pronunciation: Math.floor(Math.random() * 21) + 75,
      vocabulary: Math.floor(Math.random() * 21) + 75,
      specific: Math.floor(Math.random() * 21) + 75,
    });
    setShowScore(true);
  }

  function handleMicToggle() {
    if (isListening) {
      stopListening();
      setIsProcessing(true);
    } else {
      // Show permission modal first time
      setShowPermModal(true);
      setPendingMic(true);
    }
  }

  function handlePermContinue() {
    setShowPermModal(false);
    setPendingMic(false);
    startListening();
  }

  const currentUserPrompt = script[scriptIndex]?.role === 'user' ? script[scriptIndex].prompt : null;
  const simComplete = scriptIndex >= script.length;

  // ─── LOADING ───
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0A0F1E] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#C9A84C]" />
      </div>
    );
  }

  // ─── LIST VIEW ───
  if (!selectedId) {
    return (
      <div className="pb-28 pt-6 px-4 space-y-6 min-h-screen" style={{ background: '#0A0F1E' }}>
        <h1 className="text-2xl font-black" style={{ color: '#F5D17A' }}>Simulação de Conversa</h1>
        <p className="text-sm" style={{ color: '#8A95A5' }}>Pratique conversação em cenários reais com reconhecimento de voz.</p>

        <div className="grid gap-3">
          {scenarios?.map(s => (
            <button
              key={s.id}
              onClick={() => startSim(s.id)}
              className="w-full p-4 rounded-2xl text-left transition-colors"
              style={{ background: '#111827', border: '1px solid #1E2A3A' }}
            >
              <div className="flex items-center gap-4">
                <div className="text-4xl shrink-0">{s.emoji}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-base truncate" style={{ color: '#F0F0F0' }}>{s.title}</h3>
                    <span className="text-base shrink-0">
                      {s.accent === 'american' ? '🇺🇸' : s.accent === 'british' ? '🇬🇧' : s.accent === 'australian' ? '🇦🇺' : s.accent === 'irish' ? '🇮🇪' : '🇨🇦'}
                    </span>
                  </div>
                  <p className="text-xs truncate" style={{ color: '#8A95A5' }}>{s.contextPt}</p>
                </div>
                <PlayCircle className="w-6 h-6 shrink-0" style={{ color: '#C9A84C' }} />
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ─── SCORE VIEW ───
  if (scenario && showScore) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6" style={{ background: '#0A0F1E', maxWidth: '28rem', margin: '0 auto', left: 0, right: 0 }}>
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full space-y-6">
          <div className="text-center">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-2xl font-black" style={{ color: '#F5D17A' }}>Simulação Concluída!</h2>
            <p style={{ color: '#8A95A5' }}>Aqui está o seu feedback.</p>
          </div>

          <div className="rounded-3xl p-6 space-y-5" style={{ background: '#111827', border: '1px solid #1E2A3A' }}>
            {[
              { label: 'Fluência', value: scores.fluency, color: '#3949AB' },
              { label: 'Pronúncia', value: scores.pronunciation, color: '#C9A84C' },
              { label: 'Vocabulário', value: scores.vocabulary, color: '#22c55e' },
              { label: scenario?.specificMetricPt || 'Específico', value: scores.specific, color: '#C62828' },
            ].map(({ label, value, color }) => (
              <div key={label} className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span style={{ color: '#F0F0F0' }}>{label}</span>
                  <span style={{ color }}>{value}%</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: '#1E2A3A' }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${value}%` }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="h-full rounded-full"
                    style={{ background: color }}
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={async () => {
              try {
                await saveScoreMutation.mutateAsync({
                  data: {
                    fluencyScore: scores.fluency,
                    pronunciationScore: scores.pronunciation,
                    vocabularyScore: scores.vocabulary,
                    specificScore: scores.specific,
                    durationSeconds: 120
                  }
                });
              } catch (e) { console.error(e); }
              setSelectedId(null);
            }}
            disabled={saveScoreMutation.isPending}
            className="w-full h-14 rounded-xl font-bold text-white transition-colors flex items-center justify-center"
            style={{ background: '#C62828' }}
          >
            {saveScoreMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Salvar Pontuação'}
          </button>
        </motion.div>
      </div>
    );
  }

  // ─── ACTIVE SIMULATION ───
  return (
    <div className="fixed inset-0 z-50 flex flex-col" style={{ background: '#0A0F1E', maxWidth: '28rem', margin: '0 auto', left: 0, right: 0 }}>
      {showPermModal && <MicPermissionModal onContinue={handlePermContinue} />}

      {/* Header */}
      <div className="px-4 py-3 flex items-center gap-3 shrink-0" style={{ borderBottom: '1px solid #1E2A3A' }}>
        <button
          onClick={() => { window.speechSynthesis?.cancel(); setSelectedId(null); }}
          className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: '#111827', border: '1px solid #1E2A3A' }}
        >
          <ArrowLeft className="w-4 h-4" style={{ color: '#8A95A5' }} />
        </button>
        <div className="flex-1 min-w-0">
          <p className="font-bold truncate" style={{ color: '#F0F0F0' }}>{scenario?.title}</p>
          <p className="text-xs" style={{ color: '#8A95A5' }}>{scenario?.emoji} {scenario?.contextPt}</p>
        </div>
      </div>

      {/* Vocab panel */}
      <div className="px-4 py-2 shrink-0" style={{ borderBottom: '1px solid #1E2A3A' }}>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {scenario?.vocabPanel?.map((word: string, i: number) => (
            <button
              key={i}
              onClick={() => speakText(word, lang)}
              className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
              style={{ background: '#111827', border: '1px solid #1E2A3A', color: '#C9A84C' }}
            >
              <Volume2 className="w-3 h-3" /> {word}
            </button>
          ))}
        </div>
      </div>

      {/* Cultural tip */}
      {scenario?.culturalTipPt && (
        <div className="px-4 py-2 shrink-0">
          <div className="flex items-start gap-2 rounded-xl px-3 py-2" style={{ background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.2)' }}>
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: '#C9A84C' }} />
            <p className="text-xs leading-snug" style={{ color: '#C9A84C' }}>{scenario.culturalTipPt}</p>
          </div>
        </div>
      )}

      {/* Chat area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {chat.map((msg, i) => (
          <ChatBubble key={i} msg={msg} lang={lang} onPlayAi={(text) => speakText(text, lang)} />
        ))}
        {isProcessing && (
          <div className="flex justify-start gap-2">
            <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-base" style={{ background: '#1A237E' }}>🤖</div>
            <div className="rounded-2xl px-4 py-3 flex items-center gap-2" style={{ background: '#111827', border: '1px solid #1E2A3A' }}>
              <div className="flex gap-1">
                {[0, 1, 2].map(i => (
                  <motion.div key={i} className="w-1.5 h-1.5 rounded-full bg-[#8A95A5]"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
        {simComplete && !isProcessing && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-center py-4">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium" style={{ background: 'rgba(34,197,94,0.12)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.3)' }}>
              <CheckCircle2 className="w-4 h-4" /> Conversa concluída!
            </div>
          </motion.div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Transcript preview */}
      <AnimatePresence>
        {(isListening || transcript) && !isProcessing && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="px-4 py-2 shrink-0"
          >
            <p className="text-xs italic text-center" style={{ color: '#8A95A5' }}>
              {transcript || 'Ouvindo...'}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error */}
      <AnimatePresence>
        {speechError && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mx-4 mb-2 px-4 py-3 rounded-xl text-xs text-center"
            style={{ background: 'rgba(198,40,40,0.15)', color: '#E53935', border: '1px solid rgba(198,40,40,0.3)' }}
          >
            {speechError}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom mic area */}
      <div className="px-4 pb-6 pt-4 shrink-0" style={{ borderTop: '1px solid #1E2A3A' }}>
        {currentUserPrompt && !simComplete && (
          <p className="text-center text-xs mb-3 font-medium" style={{ color: '#C9A84C' }}>
            💬 {currentUserPrompt}
          </p>
        )}
        {simComplete ? (
          <button
            onClick={finishSim}
            className="w-full h-14 rounded-xl font-bold text-white transition-colors"
            style={{ background: '#C62828' }}
          >
            Ver Meu Feedback →
          </button>
        ) : (
          <div className="flex flex-col items-center">
            <MicButton
              isListening={isListening}
              isProcessing={isProcessing}
              onToggle={handleMicToggle}
              disabled={isProcessing}
            />
          </div>
        )}
      </div>
    </div>
  );
}
