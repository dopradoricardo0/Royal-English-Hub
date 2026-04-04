import { useGetLesson, useCompleteLesson } from "@workspace/api-client-react";
import { useState, useRef, useCallback, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Mic, MicOff, Volume2, ChevronRight, X, Zap, Trophy, Star, RotateCcw, CheckCircle2, XCircle, ArrowRight, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useVoice } from "@/hooks/useVoice";
import { getLessonContent, COACH_MESSAGES, type LessonStep } from "@/lib/lesson-content";
import { useUser } from "@/contexts/UserContext";

// ──────────────────────────────────────────────
// Step Component: Intro
// ──────────────────────────────────────────────
function IntroStep({ step, onNext }: { step: Extract<LessonStep, { type: 'intro' }>, onNext: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4 gap-6"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
        className="text-8xl"
      >
        {step.emoji}
      </motion.div>
      <motion.h2
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="text-2xl font-bold leading-tight"
      >
        {step.hook}
      </motion.h2>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="bg-primary/10 border border-primary/30 rounded-2xl p-4 w-full"
      >
        <p className="text-xs text-muted-foreground mb-1 uppercase tracking-widest">Objetivo da aula</p>
        <p className="font-semibold text-primary">{step.objectiveEn}</p>
        <p className="text-sm text-muted-foreground mt-1">{step.objectivePt}</p>
      </motion.div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="w-full">
        <Button className="w-full h-14 text-lg" onClick={onNext}>
          Vamos começar! <ArrowRight className="ml-2 w-5 h-5" />
        </Button>
      </motion.div>
    </motion.div>
  );
}

// ──────────────────────────────────────────────
// Step Component: Tap-Reveal Cards
// ──────────────────────────────────────────────
function TapRevealStep({ step, onNext }: { step: Extract<LessonStep, { type: 'tap-reveal' }>, onNext: () => void }) {
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const { playAudio: speak } = useVoice();
  const allRevealed = revealed.size === step.cards.length;

  return (
    <div className="space-y-4">
      <p className="text-muted-foreground text-sm">{step.prompt}</p>
      <div className="grid gap-3">
        {step.cards.map((card, i) => {
          const isRevealed = revealed.has(i);
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              onClick={() => {
                setRevealed(prev => new Set([...prev, i]));
                speak(card.word);
              }}
              className={`rounded-2xl border cursor-pointer transition-all duration-300 overflow-hidden ${
                isRevealed ? 'border-primary/50 bg-primary/5' : 'border-border/50 bg-card/50'
              }`}
            >
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-lg">{card.word}</span>
                  <Volume2 className={`w-5 h-5 ${isRevealed ? 'text-primary' : 'text-muted-foreground'}`} />
                </div>
                <AnimatePresence>
                  {isRevealed && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-3 pt-3 border-t border-border/50 space-y-2"
                    >
                      <p className="text-primary font-semibold">{card.meaning}</p>
                      <p className="text-sm text-foreground/80 italic">"{card.example}"</p>
                      <p className="text-xs text-muted-foreground">"{card.examplePt}"</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          );
        })}
      </div>
      {!allRevealed && (
        <p className="text-center text-xs text-muted-foreground">Toque em cada frase para revelar → {revealed.size}/{step.cards.length} reveladas</p>
      )}
      <AnimatePresence>
        {allRevealed && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Button className="w-full h-12" onClick={onNext}>
              Próximo <ChevronRight className="ml-1 w-4 h-4" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ──────────────────────────────────────────────
// Step Component: Multiple Choice
// ──────────────────────────────────────────────
function MultipleChoiceStep({ step, onNext }: { step: Extract<LessonStep, { type: 'multiple-choice' }>, onNext: () => void }) {
  const [selected, setSelected] = useState<number | null>(null);
  const isCorrect = selected === step.correctIndex;
  const answered = selected !== null;
  const messages = isCorrect ? COACH_MESSAGES.correct : COACH_MESSAGES.incorrect;
  const coachMsg = messages[Math.floor(Math.random() * messages.length)];

  return (
    <div className="space-y-5">
      <div className="bg-card/50 border border-border/50 rounded-2xl p-4">
        <p className="font-bold text-lg leading-snug">{step.question}</p>
        <p className="text-sm text-muted-foreground mt-1">{step.questionPt}</p>
      </div>

      <div className="grid gap-3">
        {step.options.map((option, i) => {
          let variant = 'default';
          if (answered) {
            if (i === step.correctIndex) variant = 'correct';
            else if (i === selected) variant = 'wrong';
            else variant = 'dim';
          }
          return (
            <motion.button
              key={i}
              whileTap={!answered ? { scale: 0.97 } : {}}
              onClick={() => !answered && setSelected(i)}
              className={`w-full text-left p-4 rounded-2xl border font-medium transition-all duration-200 flex items-center gap-3
                ${variant === 'correct' ? 'bg-green-500/20 border-green-500 text-green-400' :
                  variant === 'wrong' ? 'bg-red-500/20 border-red-500 text-red-400' :
                  variant === 'dim' ? 'opacity-40 border-border/30 bg-card/20' :
                  'border-border/50 bg-card/50 hover:border-primary/50 hover:bg-primary/5 active:bg-primary/10'
                }`}
            >
              <span className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-sm font-bold shrink-0
                ${variant === 'correct' ? 'border-green-500 bg-green-500 text-white' :
                  variant === 'wrong' ? 'border-red-500 bg-red-500 text-white' :
                  'border-current'}
              `}>
                {variant === 'correct' ? '✓' : variant === 'wrong' ? '✗' : String.fromCharCode(65 + i)}
              </span>
              {option}
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence>
        {answered && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-2xl p-4 border ${isCorrect ? 'bg-green-500/10 border-green-500/40' : 'bg-orange-500/10 border-orange-500/40'}`}
          >
            <p className={`font-bold mb-1 ${isCorrect ? 'text-green-400' : 'text-orange-400'}`}>{coachMsg}</p>
            <p className="text-sm text-foreground/80">{isCorrect ? step.explanation : step.explanationPt}</p>
            <Button className="w-full mt-4 h-12" onClick={onNext}>
              Continuar <ChevronRight className="ml-1 w-4 h-4" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ──────────────────────────────────────────────
// Step Component: Fill in the Blank
// ──────────────────────────────────────────────
function FillBlankStep({ step, onNext }: { step: Extract<LessonStep, { type: 'fill-blank' }>, onNext: () => void }) {
  const [chosen, setChosen] = useState<string | null>(null);
  const options = [step.answer, ...step.distractors].sort(() => Math.random() - 0.5);
  const isCorrect = chosen === step.answer;
  const answered = chosen !== null;

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">Complete a frase:</p>
      <div className="bg-card/50 border border-border/50 rounded-2xl p-5 text-center space-y-2">
        <p className="text-xs text-muted-foreground italic mb-3">{step.translationPt}</p>
        <p className="text-xl font-semibold leading-relaxed">
          {step.before}{' '}
          <span className={`inline-block min-w-[80px] px-3 py-1 rounded-lg border-b-2 transition-all ${
            !answered ? 'border-primary text-primary' :
            isCorrect ? 'bg-green-500/20 border-green-500 text-green-400' : 'bg-red-500/20 border-red-500 text-red-400'
          }`}>
            {chosen || '______'}
          </span>
          {' '}{step.after}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {options.map((opt) => (
          <motion.button
            key={opt}
            whileTap={!answered ? { scale: 0.95 } : {}}
            onClick={() => !answered && setChosen(opt)}
            className={`p-4 rounded-2xl border font-bold text-lg transition-all
              ${answered && opt === step.answer ? 'bg-green-500/20 border-green-500 text-green-400' :
                answered && opt === chosen && !isCorrect ? 'bg-red-500/20 border-red-500 text-red-400' :
                answered ? 'opacity-40 border-border/30' :
                'border-border/50 bg-card/50 hover:border-primary/50 active:bg-primary/10'
              }`}
          >
            {opt}
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {answered && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className={`rounded-2xl p-4 mb-3 ${isCorrect ? 'bg-green-500/10 border border-green-500/40' : 'bg-orange-500/10 border border-orange-500/40'}`}>
              <p className={`font-bold ${isCorrect ? 'text-green-400' : 'text-orange-400'}`}>
                {isCorrect ? '🎯 Perfeito!' : `💡 A resposta correta é: "${step.answer}"`}
              </p>
            </div>
            <Button className="w-full h-12" onClick={onNext}>
              Continuar <ChevronRight className="ml-1 w-4 h-4" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ──────────────────────────────────────────────
// Step Component: Sentence Builder
// ──────────────────────────────────────────────
function SentenceBuilderStep({ step, onNext }: { step: Extract<LessonStep, { type: 'sentence-builder' }>, onNext: () => void }) {
  // Scramble once with ref so re-renders don't re-shuffle
  const scrambled = useRef([...step.words].sort(() => Math.random() - 0.5)).current;
  const [available, setAvailable] = useState(scrambled);
  const [built, setBuilt] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const correctSentence = step.words.join(' ');

  // Positional check: every word must be in the EXACT same position as step.words
  const isCorrect = built.length === step.words.length &&
    step.words.every((word, index) => built[index]?.toLowerCase() === word.toLowerCase());

  const addWord = (word: string, idx: number) => {
    if (checked) return;
    setBuilt(prev => [...prev, word]);
    setAvailable(prev => prev.filter((_, i) => i !== idx));
  };

  const removeWord = (idx: number) => {
    if (checked) return;
    const word = built[idx];
    setBuilt(prev => prev.filter((_, i) => i !== idx));
    setAvailable(prev => [...prev, word]);
  };

  const reset = () => {
    setBuilt([]);
    setAvailable(scrambled);
    setChecked(false);
  };

  return (
    <div className="space-y-5">
      <div className="text-center">
        <p className="text-sm text-muted-foreground mb-1">Monte a frase:</p>
        <p className="text-base font-semibold text-primary">{step.translation}</p>
        <p className="text-xs text-muted-foreground mt-1">💡 {step.hint}</p>
      </div>

      {/* Drop zone */}
      <div className={`min-h-[64px] rounded-2xl border-2 border-dashed p-3 flex flex-wrap gap-2 transition-colors ${
        built.length === 0 ? 'border-border/40' :
        checked && isCorrect ? 'border-green-500' :
        checked && !isCorrect ? 'border-red-500' : 'border-primary/50'
      }`}>
        {built.length === 0 && <span className="text-muted-foreground text-sm self-center w-full text-center">Toque nas palavras abaixo →</span>}
        {built.map((word, i) => (
          <motion.button
            key={`${word}-${i}`}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            onClick={() => removeWord(i)}
            className="bg-primary/20 text-primary border border-primary/40 px-3 py-1.5 rounded-xl font-semibold text-sm"
          >
            {word}
          </motion.button>
        ))}
      </div>

      {/* Word bank */}
      <div className="flex flex-wrap gap-2 justify-center min-h-[40px]">
        {available.map((word, i) => (
          <motion.button
            key={`${word}-${i}`}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => addWord(word, i)}
            className="bg-card border border-border/60 px-4 py-2 rounded-xl font-medium text-sm hover:border-primary/50 active:bg-primary/10"
          >
            {word}
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {checked ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className={`rounded-2xl p-4 mb-3 ${isCorrect ? 'bg-green-500/10 border border-green-500/40' : 'bg-orange-500/10 border border-orange-500/40'}`}>
              <p className={`font-bold ${isCorrect ? 'text-green-400' : 'text-orange-400'}`}>
                {isCorrect ? '✨ Perfeito! Frase correta!' : `💡 Certo: "${correctSentence}"`}
              </p>
            </div>
            <div className="flex gap-3">
              {!isCorrect && <Button variant="outline" className="flex-1 h-12" onClick={reset}><RotateCcw className="mr-2 w-4 h-4" /> Tentar de novo</Button>}
              <Button className="flex-1 h-12" onClick={onNext}>Continuar <ChevronRight className="ml-1 w-4 h-4" /></Button>
            </div>
          </motion.div>
        ) : (
          built.length === step.words.length && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Button className="w-full h-12" onClick={() => setChecked(true)}>
                Verificar resposta ✓
              </Button>
            </motion.div>
          )
        )}
      </AnimatePresence>
    </div>
  );
}

// ──────────────────────────────────────────────
// Step Component: Accent Compare
// ──────────────────────────────────────────────
function AccentCompareStep({ step, onNext }: { step: Extract<LessonStep, { type: 'accent-compare' }>, onNext: () => void }) {
  const { playAudio: speak } = useVoice();
  return (
    <div className="space-y-5">
      <div className="text-center space-y-1">
        <p className="font-semibold">{step.context}</p>
        <p className="text-sm text-muted-foreground">{step.contextPt}</p>
      </div>
      <div className="grid gap-3">
        {step.pairs.map((pair, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.15 }}
            className="rounded-2xl border border-border/50 bg-card/50 overflow-hidden"
          >
            <div className="px-4 py-2 bg-border/20 text-xs text-muted-foreground font-medium uppercase tracking-wider">{pair.label}</div>
            <div className="grid grid-cols-2 divide-x divide-border/50">
              <button onClick={() => speak(pair.us)} className="p-4 text-center hover:bg-primary/5 transition-colors group">
                <div className="text-lg mb-1">🇺🇸</div>
                <p className="font-bold text-sm">{pair.us}</p>
                <Volume2 className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary mx-auto mt-1 transition-colors" />
              </button>
              <button onClick={() => speak(pair.uk)} className="p-4 text-center hover:bg-primary/5 transition-colors group">
                <div className="text-lg mb-1">🇬🇧</div>
                <p className="font-bold text-sm">{pair.uk}</p>
                <Volume2 className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary mx-auto mt-1 transition-colors" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
      <Button className="w-full h-12" onClick={onNext}>
        Entendido! <ChevronRight className="ml-1 w-4 h-4" />
      </Button>
    </div>
  );
}

// ──────────────────────────────────────────────
// Step Component: Speak Now
// ──────────────────────────────────────────────
function SpeakNowStep({ step, onNext }: { step: Extract<LessonStep, { type: 'speak-now' }>, onNext: () => void }) {
  const { playAudio: speak } = useVoice();
  const [recording, setRecording] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [transcript, setTranscript] = useState('');
  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startRecording = useCallback(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setScore(8);
      setTranscript(step.phrase);
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognitionRef.current = recognition;

    recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript;
      setTranscript(text);
      const targetWords = step.phrase.toLowerCase().split(/\s+/).filter(w => w.length > 3);
      const spokenWords = text.toLowerCase().split(/\s+/);
      const matches = targetWords.filter(w => spokenWords.some(s => s.includes(w.slice(0, 4)))).length;
      const rawScore = Math.round((matches / Math.max(targetWords.length, 1)) * 10);
      setScore(Math.min(10, Math.max(5, rawScore)));
      setRecording(false);
    };
    recognition.onerror = () => { setScore(7); setTranscript("(não reconhecido — tente novamente)"); setRecording(false); };
    recognition.onend = () => setRecording(false);

    recognition.start();
    setRecording(true);
    timerRef.current = setTimeout(() => { try { recognition.stop(); } catch (_) {} }, 8000);
  }, [step.phrase]);

  const stopRecording = () => {
    try { recognitionRef.current?.stop(); } catch (_) {}
    setRecording(false);
  };

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    try { recognitionRef.current?.stop(); } catch (_) {}
  }, []);

  const scoreColor = score !== null ? (score >= 8 ? 'text-green-400' : score >= 6 ? 'text-yellow-400' : 'text-orange-400') : '';

  return (
    <div className="space-y-5">
      <div className="bg-card/50 border border-border/50 rounded-2xl p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <p className="font-bold text-lg leading-snug">{step.phrase}</p>
            <p className="text-sm text-muted-foreground mt-1">{step.phrasePt}</p>
          </div>
          <button
            onClick={() => speak(step.phrase)}
            className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0 hover:bg-primary/30 transition-colors"
          >
            <Volume2 className="w-5 h-5 text-primary" />
          </button>
        </div>
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-3">
          <p className="text-xs text-primary font-medium">💡 {step.tip}</p>
        </div>
      </div>

      {/* Mic Button */}
      {score === null && (
        <div className="flex flex-col items-center gap-4">
          <motion.button
            onClick={recording ? stopRecording : startRecording}
            whileTap={{ scale: 0.95 }}
            animate={recording ? { scale: [1, 1.05, 1] } : {}}
            transition={{ repeat: recording ? Infinity : 0, duration: 0.8 }}
            className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg transition-all ${
              recording ? 'bg-red-500 shadow-red-500/30' : 'bg-primary shadow-primary/30'
            }`}
          >
            {recording ? <MicOff className="w-8 h-8 text-white" /> : <Mic className="w-8 h-8 text-white" />}
          </motion.button>
          <p className="text-sm text-muted-foreground">
            {recording ? '🔴 Gravando... toque para parar' : 'Toque para falar'}
          </p>
          {recording && (
            <motion.div className="flex gap-1.5 items-center h-8">
              {[...Array(7)].map((_, i) => (
                <motion.div
                  key={i}
                  className="w-1.5 bg-primary rounded-full"
                  animate={{ height: ['8px', '24px', '8px'] }}
                  transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.08 }}
                />
              ))}
            </motion.div>
          )}
        </div>
      )}

      {/* Score Result */}
      <AnimatePresence>
        {score !== null && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-4">
            <div className="bg-card/50 border border-border/50 rounded-2xl p-5 text-center space-y-3">
              <p className={`text-6xl font-black ${scoreColor}`}>{score}<span className="text-2xl text-muted-foreground">/10</span></p>
              <p className="font-bold text-lg">
                {score >= 9 ? '🔥 Pronúncia incrível!' : score >= 7 ? '⚡ Muito bom! Continue!' : '💪 Bom esforço! Pratique mais!'}
              </p>
              {transcript && (
                <div className="bg-border/20 rounded-xl p-3 text-sm text-left">
                  <p className="text-xs text-muted-foreground mb-1">Você disse:</p>
                  <p className="text-foreground/80 italic">"{transcript}"</p>
                </div>
              )}
              <Progress value={score * 10} className="h-3" />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 h-12" onClick={() => { setScore(null); setTranscript(''); }}>
                <RotateCcw className="mr-2 w-4 h-4" /> Repetir
              </Button>
              <Button className="flex-1 h-12" onClick={onNext}>
                Continuar <ChevronRight className="ml-1 w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ──────────────────────────────────────────────
// Step Component: Mini Scenario
// ──────────────────────────────────────────────
function ScenarioStep({ step, onNext }: { step: Extract<LessonStep, { type: 'scenario' }>, onNext: () => void }) {
  const { playAudio: speak } = useVoice();
  const [visibleCount, setVisibleCount] = useState(1);
  const [showUserTurn, setShowUserTurn] = useState(false);
  const [userSpoken, setUserSpoken] = useState(false);

  const advance = () => {
    if (visibleCount < step.exchanges.length) {
      setVisibleCount(v => v + 1);
    } else {
      setShowUserTurn(true);
    }
  };

  useEffect(() => {
    if (step.exchanges[0]?.role === 'ai') {
      speak(step.exchanges[0].text);
    }
  }, []);

  return (
    <div className="space-y-4">
      <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4">
        <p className="font-bold text-sm">🎬 Cena:</p>
        <p className="text-sm mt-1">{step.scene}</p>
        <p className="text-xs text-muted-foreground mt-1">{step.scenePt}</p>
      </div>

      <div className="space-y-3">
        {step.exchanges.slice(0, visibleCount).map((ex, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className={`flex gap-3 ${ex.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0 ${ex.role === 'ai' ? 'bg-primary/20 text-primary' : 'bg-green-500/20 text-green-400'}`}>
                {ex.role === 'ai' ? '🤖' : '👤'}
              </div>
              <div className={`max-w-[75%] rounded-2xl p-3 ${ex.role === 'ai' ? 'bg-card/70 border border-border/50' : 'bg-primary/20 border border-primary/30'}`}>
                <p className="font-medium text-sm">{ex.text}</p>
                <p className="text-xs text-muted-foreground mt-1">{ex.textPt}</p>
                {ex.role === 'ai' && (
                  <button onClick={() => speak(ex.text)} className="mt-2 text-primary">
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {!showUserTurn && visibleCount <= step.exchanges.length && (
        <Button variant="outline" className="w-full h-10" onClick={advance}>
          {visibleCount < step.exchanges.length ? 'Próxima fala →' : 'Minha vez de responder →'}
        </Button>
      )}

      <AnimatePresence>
        {showUserTurn && !userSpoken && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-4">
              <p className="text-sm font-bold text-yellow-400">🎯 Sua vez!</p>
              <p className="text-sm mt-1">{step.userPrompt}</p>
            </div>
            <div className="bg-card/50 border border-border/50 rounded-2xl p-4">
              <p className="text-xs text-muted-foreground mb-2">Sugestão de resposta:</p>
              <p className="font-medium text-sm italic">"{step.userLine}"</p>
              <button onClick={() => speak(step.userLine)} className="text-primary mt-2">
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
            <Button className="w-full h-12" onClick={() => { setUserSpoken(true); speak(step.userLine); }}>
              <Volume2 className="mr-2 w-4 h-4" /> Falar esta frase
            </Button>
          </motion.div>
        )}

        {userSpoken && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-4 mb-3">
              <p className="font-bold text-green-400">🎉 Ótima resposta! Você respondeu em inglês!</p>
            </div>
            <Button className="w-full h-12" onClick={onNext}>
              Finalizar cenário <ChevronRight className="ml-1 w-4 h-4" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ──────────────────────────────────────────────
// Step Component: Coach Tip
// ──────────────────────────────────────────────
function CoachTipStep({ step, onNext }: { step: Extract<LessonStep, { type: 'coach-tip' }>, onNext: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center text-center gap-6 py-8"
    >
      <div className="text-7xl">{step.icon}</div>
      <div className="bg-primary/10 border border-primary/30 rounded-2xl p-6 space-y-3">
        <p className="font-bold text-lg leading-snug">{step.message}</p>
        <p className="text-sm text-muted-foreground">{step.messagePt}</p>
      </div>
      <Button className="w-full h-14 text-lg" onClick={onNext}>
        Continuar! <ArrowRight className="ml-2 w-5 h-5" />
      </Button>
    </motion.div>
  );
}

// ──────────────────────────────────────────────
// Destrava Mode Modal
// ──────────────────────────────────────────────
function DestravaModal({ prompt, onClose }: { prompt: string; onClose: () => void }) {
  const { playAudio: speak } = useVoice();
  const [recording, setRecording] = useState(false);
  const [messages, setMessages] = useState<{ role: 'ai' | 'user'; text: string }[]>([
    { role: 'ai', text: "Hey! Let's talk! " + prompt }
  ]);
  const recognitionRef = useRef<any>(null);

  useEffect(() => { speak(messages[0].text); }, []);

  const handleSpeak = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMessages(prev => [...prev,
        { role: 'user', text: "(fale em voz alta em inglês!)" },
        { role: 'ai', text: "Great effort! Keep speaking — every word counts. Try adding more details!" }
      ]);
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.onresult = (e: any) => {
      const text = e.results[0][0].transcript;
      const responses = [
        "Great! Can you tell me more about that?",
        "Interesting! And what do you think about it?",
        "Nice! How does that make you feel?",
        "Really? That's fascinating! What happened next?",
        "I love that! Keep going!"
      ];
      const reply = responses[Math.floor(Math.random() * responses.length)];
      setMessages(prev => [...prev, { role: 'user', text }, { role: 'ai', text: reply }]);
      speak(reply);
      setRecording(false);
    };
    recognition.onerror = () => setRecording(false);
    recognition.onend = () => setRecording(false);
    recognition.start();
    setRecording(true);
    setTimeout(() => { try { recognition.stop(); } catch (_) {} }, 10000);
    recognitionRef.current = recognition;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex flex-col"
    >
      <div className="flex-1 flex flex-col max-w-md mx-auto w-full">
        <div className="flex items-center justify-between p-4 border-b border-border/50">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="font-bold text-green-400">DESTRAVA MODE</span>
            <Zap className="w-4 h-4 text-yellow-400" />
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-border/50 flex items-center justify-center">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                msg.role === 'ai' ? 'bg-primary/20 border border-primary/40' : 'bg-green-500/20 border border-green-500/40'
              }`}>
                {msg.text}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="p-4 border-t border-border/50">
          <motion.button
            onClick={handleSpeak}
            disabled={recording}
            whileTap={{ scale: 0.97 }}
            className={`w-full h-16 rounded-2xl font-bold text-white flex items-center justify-center gap-3 ${
              recording ? 'bg-red-500' : 'bg-gradient-to-r from-primary to-yellow-500'
            }`}
          >
            {recording ? <><MicOff className="w-6 h-6" /> Gravando...</> : <><Mic className="w-6 h-6" /> Falar em inglês</>}
          </motion.button>
          <p className="text-center text-xs text-muted-foreground mt-2">Sem teoria. Só falar. 🔥</p>
        </div>
      </div>
    </motion.div>
  );
}

// ──────────────────────────────────────────────
// Completion Screen
// ──────────────────────────────────────────────
function CompletionScreen({ xpReward, onFinish }: { xpReward: number; onFinish: () => void }) {
  const confetti = Array.from({ length: 20 }, (_, i) => i);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4 gap-6 relative overflow-hidden"
    >
      {confetti.map(i => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 rounded-full"
          style={{
            backgroundColor: ['#C9A84C', '#FFD700', '#FFA500', '#FF6B6B', '#4ECDC4'][i % 5],
            left: `${Math.random() * 100}%`,
            top: '-10px'
          }}
          animate={{ y: ['0vh', '110vh'], rotate: [0, 360 * (Math.random() > 0.5 ? 1 : -1)], x: [(Math.random() - 0.5) * 100] }}
          transition={{ duration: 2 + Math.random() * 2, delay: Math.random() * 0.5, ease: 'easeIn' }}
        />
      ))}

      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
        className="w-28 h-28 rounded-full bg-primary/20 border-4 border-primary flex items-center justify-center"
      >
        <Trophy className="w-14 h-14 text-primary" />
      </motion.div>

      <div className="space-y-2">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-3xl font-black"
        >
          Lição Concluída!
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-muted-foreground"
        >
          Você está evoluindo rapidamente 🚀
        </motion.p>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.8 }}
        className="bg-primary/10 border border-primary/30 rounded-2xl px-8 py-5 flex items-center gap-3"
      >
        <Star className="w-8 h-8 text-primary fill-primary" />
        <div className="text-left">
          <p className="text-3xl font-black text-primary">+{xpReward}</p>
          <p className="text-sm text-muted-foreground">XP ganhos</p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.0 }}
        className="w-full space-y-3"
      >
        <Button className="w-full h-14 text-lg" onClick={onFinish}>
          <CheckCircle2 className="mr-2 w-5 h-5" /> Ver Próxima Lição
        </Button>
      </motion.div>
    </motion.div>
  );
}

// ──────────────────────────────────────────────
// MAIN LESSON DETAIL COMPONENT
// ──────────────────────────────────────────────
export default function LessonDetail({ params }: { params: { id: string } }) {
  const id = parseInt(params.id, 10);
  const { data: lesson, isLoading } = useGetLesson(id);
  const completeMutation = useCompleteLesson();
  const [, setLocation] = useLocation();
  const { profile } = useUser();

  const [currentStep, setCurrentStep] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [showDestrava, setShowDestrava] = useState(false);

  const lessonContent = getLessonContent(id);
  const steps = lessonContent?.steps ?? [];
  const progress = steps.length > 0 ? Math.round((currentStep / steps.length) * 100) : 0;

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(s => s + 1);
    } else {
      handleComplete();
    }
  };

  const handleComplete = async () => {
    try {
      await completeMutation.mutateAsync({ id });
    } catch (_) {}
    setCompleted(true);
  };

  const handleFinish = () => setLocation('/lessons');

  if (isLoading || !lesson) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (completed) {
    return <CompletionScreen xpReward={lesson.xpReward} onFinish={handleFinish} />;
  }

  const currentStepData = steps[currentStep];

  // Fallback for lessons without rich content
  if (!currentStepData) {
    return (
      <div className="pb-24 pt-safe-top min-h-screen flex flex-col bg-background">
        <div className="p-4 border-b border-border flex items-center justify-between sticky top-0 bg-background/80 backdrop-blur z-10">
          <Button variant="ghost" size="sm" onClick={() => window.history.back()}>← Voltar</Button>
          <span className="text-sm text-muted-foreground font-medium">Semana {lesson.week} · Dia {lesson.day}</span>
        </div>
        <div className="p-6 flex-1 space-y-6">
          <h1 className="text-3xl font-bold">{lesson.title}</h1>
          <p className="text-muted-foreground">{lesson.description}</p>
          <div className="bg-secondary/30 p-6 rounded-xl border border-border/50" dangerouslySetInnerHTML={{ __html: lesson.content || '' }} />
        </div>
        <div className="p-6 border-t border-border sticky bottom-0 bg-background/80 backdrop-blur">
          <Button className="w-full h-14 text-lg" onClick={handleComplete}>
            {completeMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : `Concluir +${lesson.xpReward} XP`}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-background/90 backdrop-blur border-b border-border/50">
        <div className="flex items-center justify-between px-4 py-3">
          <button
            onClick={() => window.history.back()}
            className="w-8 h-8 rounded-full bg-border/50 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex-1 mx-3">
            <Progress value={progress} className="h-2.5" />
          </div>

          <button
            onClick={() => setShowDestrava(true)}
            className="flex items-center gap-1.5 bg-yellow-500/20 border border-yellow-500/40 text-yellow-400 text-xs font-bold px-3 py-1.5 rounded-full hover:bg-yellow-500/30 transition-colors"
          >
            <Zap className="w-3.5 h-3.5" />
            Destrava
          </button>
        </div>

        <div className="px-4 pb-2 flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            {lesson.title} · {currentStep + 1}/{steps.length}
          </p>
          <p className="text-xs text-primary font-bold">+{lesson.xpReward} XP</p>
        </div>
      </div>

      {/* Step Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-5 pb-24">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.25 }}
            >
              {currentStepData.type === 'intro' && <IntroStep step={currentStepData} onNext={handleNext} />}
              {currentStepData.type === 'tap-reveal' && <TapRevealStep step={currentStepData} onNext={handleNext} />}
              {currentStepData.type === 'multiple-choice' && <MultipleChoiceStep step={currentStepData} onNext={handleNext} />}
              {currentStepData.type === 'fill-blank' && <FillBlankStep step={currentStepData} onNext={handleNext} />}
              {currentStepData.type === 'sentence-builder' && <SentenceBuilderStep step={currentStepData} onNext={handleNext} />}
              {currentStepData.type === 'accent-compare' && <AccentCompareStep step={currentStepData} onNext={handleNext} />}
              {currentStepData.type === 'speak-now' && <SpeakNowStep step={currentStepData} onNext={handleNext} />}
              {currentStepData.type === 'scenario' && <ScenarioStep step={currentStepData} onNext={handleNext} />}
              {currentStepData.type === 'coach-tip' && <CoachTipStep step={currentStepData} onNext={handleNext} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Destrava Mode */}
      <AnimatePresence>
        {showDestrava && lessonContent && (
          <DestravaModal prompt={lessonContent.destravaPrompt} onClose={() => setShowDestrava(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}
