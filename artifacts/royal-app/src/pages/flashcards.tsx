import { useGetFlashcards, useReviewFlashcard } from "@workspace/api-client-react";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Volume2, ArrowLeft, RotateCcw } from "lucide-react";
import { useUser } from "@/contexts/UserContext";
import { useVoice } from "@/hooks/useVoice";

// ───────────── Phase type ─────────────
type Phase = 1 | 2 | 3 | 4;
// 1: Listen  |  2: See Card  |  3: Flip  |  4: Self-Assess

// ───────────── Deck selector view ─────────────
function DeckSelector({ flashcards, onStart }: { flashcards: any[], onStart: (deckType: string | null) => void }) {
  const decks = Array.from(new Set(flashcards.map(c => c.deckType)));
  return (
    <div className="min-h-screen bg-[#0A0F1E] flex flex-col px-6 py-8 pt-16">
      <h1 className="text-2xl font-black text-[#F5D17A] mb-1">Flashcards</h1>
      <p className="text-[#8A95A5] text-sm mb-8">Escolha um deck ou estude todos</p>

      <div className="space-y-3 mb-8">
        <button
          onClick={() => onStart(null)}
          className="w-full p-4 rounded-2xl border border-[#C9A84C]/40 bg-[rgba(201,168,76,0.08)] hover:bg-[rgba(201,168,76,0.15)] transition-colors text-left"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[rgba(201,168,76,0.15)] flex items-center justify-center text-2xl">🃏</div>
            <div>
              <p className="font-bold text-[#F5D17A]">Todos os Decks</p>
              <p className="text-[#8A95A5] text-sm">{flashcards.length} cards</p>
            </div>
          </div>
        </button>

        {decks.map(deck => {
          const count = flashcards.filter(c => c.deckType === deck).length;
          const emoji = deck === 'gospel' ? '✝️' : deck === 'kids' ? '🧸' : deck?.includes('verb') ? '⚡' : deck?.includes('daily') ? '🌅' : deck?.includes('social') ? '💬' : deck?.includes('travel') ? '✈️' : '📚';
          return (
            <button
              key={deck}
              onClick={() => onStart(deck)}
              className="w-full p-4 rounded-2xl border border-[#1E2A3A] bg-[#111827] hover:border-[#283593] transition-colors text-left"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#1E2A3A] flex items-center justify-center text-2xl">{emoji}</div>
                <div>
                  <p className="font-bold text-[#F0F0F0] capitalize">{deck?.replace(/-/g, ' ')}</p>
                  <p className="text-[#8A95A5] text-sm">{count} cards</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ───────────── Audio Waveform ─────────────
function AudioWave({ playing }: { playing: boolean }) {
  const bars = [0.4, 0.7, 1, 0.8, 0.5, 0.9, 0.6, 1, 0.7, 0.4, 0.8, 0.55, 0.95];
  return (
    <div className="flex items-center justify-center gap-1 h-16">
      {bars.map((h, i) => (
        <motion.div
          key={i}
          className="w-1.5 rounded-full bg-[#C9A84C]"
          animate={playing ? {
            height: [`${h * 12}px`, `${h * 52}px`, `${h * 12}px`],
            opacity: [0.5, 1, 0.5],
          } : { height: '6px', opacity: 0.3 }}
          transition={{
            repeat: playing ? Infinity : 0,
            duration: 0.8 + i * 0.06,
            delay: i * 0.05,
            ease: 'easeInOut',
          }}
          style={{ height: '6px' }}
        />
      ))}
    </div>
  );
}

// ───────────── Phase dots ─────────────
function PhaseDots({ phase }: { phase: Phase }) {
  return (
    <div className="flex items-center gap-2">
      {([1, 2, 3, 4] as Phase[]).map(p => (
        <div
          key={p}
          className="transition-all rounded-full"
          style={{
            width: phase === p ? '20px' : '8px',
            height: '8px',
            background: p <= phase ? '#C9A84C' : '#1E2A3A',
          }}
        />
      ))}
    </div>
  );
}

// ───────────── Main Component ─────────────
export default function Flashcards() {
  const { chosenAccent } = useUser();
  const { data: flashcards, isLoading } = useGetFlashcards();
  const reviewMutation = useReviewFlashcard();
  const { speak, isPlaying } = useVoice(chosenAccent);

  const [selectedDeck, setSelectedDeck] = useState<string | null | undefined>(undefined); // undefined = not chosen yet
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>(1);
  const [isFlipped, setIsFlipped] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const hasAutoPlayed = useRef(false);

  const deckCards = flashcards
    ? (selectedDeck ? flashcards.filter(c => c.deckType === selectedDeck) : flashcards)
    : [];
  const card = deckCards[currentIndex];

  // Auto-play on phase 1
  useEffect(() => {
    if (phase === 1 && card && !hasAutoPlayed.current) {
      hasAutoPlayed.current = true;
      const timer = setTimeout(() => speak(card.wordEn, true), 500);
      return () => clearTimeout(timer);
    }
  }, [currentIndex, phase]);

  function reset() {
    hasAutoPlayed.current = false;
    setPhase(1);
    setIsFlipped(false);
  }

  function goNext() {
    setCurrentIndex(prev => prev + 1);
    reset();
  }

  async function handleReview(difficulty: 'easy' | 'ok' | 'hard') {
    setReviewing(true);
    try {
      await reviewMutation.mutateAsync({ data: { difficulty } });
    } catch (e) { console.error(e); }
    setReviewing(false);
    goNext();
  }

  function advancePhase() {
    if (phase === 1) { setPhase(2); speak(card.wordEn); }
    else if (phase === 2) { setPhase(3); setIsFlipped(true); speak(card.exampleSentence); }
    else if (phase === 3) { setPhase(4); }
  }

  // Loading
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0A0F1E] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#C9A84C]" />
      </div>
    );
  }

  // Deck selector
  if (selectedDeck === undefined) {
    return (
      <DeckSelector
        flashcards={flashcards || []}
        onStart={(deck) => { setSelectedDeck(deck); reset(); }}
      />
    );
  }

  // Done screen
  if (!card || currentIndex >= deckCards.length) {
    return (
      <div className="min-h-screen bg-[#0A0F1E] flex flex-col items-center justify-center px-6 text-center gap-6">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }}>
          <div className="w-24 h-24 rounded-full bg-[rgba(201,168,76,0.15)] border-2 border-[#C9A84C] flex items-center justify-center text-5xl mx-auto">🏆</div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="space-y-2">
          <h2 className="text-2xl font-black text-[#F5D17A]">Deck Completo!</h2>
          <p className="text-[#8A95A5]">Você revisou {deckCards.length} cards. Excelente trabalho!</p>
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="flex gap-3 w-full max-w-sm">
          <button
            onClick={() => { setCurrentIndex(0); reset(); }}
            className="flex-1 h-12 rounded-xl border border-[#1E2A3A] text-[#8A95A5] hover:border-[#C9A84C]/40 transition-colors flex items-center justify-center gap-2 font-medium"
          >
            <RotateCcw className="w-4 h-4" /> Rever
          </button>
          <button
            onClick={() => setSelectedDeck(undefined)}
            className="flex-1 h-12 rounded-xl bg-[#C62828] hover:bg-[#E53935] text-white font-bold transition-colors"
          >
            Outro Deck
          </button>
        </motion.div>
      </div>
    );
  }

  // Progress pct
  const progress = (currentIndex / deckCards.length) * 100;

  return (
    <div className="fixed inset-0 bg-[#0A0F1E] flex flex-col" style={{ maxWidth: '28rem', margin: '0 auto', left: 0, right: 0 }}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-5 pb-3 shrink-0">
        <button
          onClick={() => setSelectedDeck(undefined)}
          className="w-10 h-10 rounded-xl border border-[#1E2A3A] flex items-center justify-center text-[#8A95A5] hover:text-[#F0F0F0] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <PhaseDots phase={phase} />
        </div>
        <div className="text-right">
          <span className="text-[#C9A84C] font-bold text-sm">{currentIndex + 1}</span>
          <span className="text-[#8A95A5] text-sm">/{deckCards.length}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mx-5 h-1 bg-[#1E2A3A] rounded-full overflow-hidden shrink-0">
        <motion.div
          className="h-full rounded-full"
          style={{ background: '#C62828' }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>

      {/* Phase label */}
      <div className="px-5 py-2 shrink-0">
        <AnimatePresence mode="wait">
          <motion.p
            key={phase}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="text-xs font-semibold uppercase tracking-widest"
            style={{ color: '#8A95A5' }}
          >
            {phase === 1 ? '🎧 Fase 1 — Ouça' : phase === 2 ? '👁️ Fase 2 — Leia' : phase === 3 ? '🔄 Fase 3 — Vire' : '⭐ Fase 4 — Avalie-se'}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Card area */}
      <div className="flex-1 flex flex-col items-center justify-center px-5 overflow-hidden">
        <AnimatePresence mode="wait">

          {/* ── Phase 1: Listen ── */}
          {phase === 1 && (
            <motion.div
              key="p1"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full flex flex-col items-center text-center gap-6"
            >
              <div
                className="w-full rounded-3xl p-8 flex flex-col items-center gap-6"
                style={{ background: '#111827', border: '1px solid #1E2A3A' }}
              >
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(201,168,76,0.12)', border: '1px solid rgba(201,168,76,0.3)' }}>
                  <Volume2 className="w-8 h-8" style={{ color: '#C9A84C' }} />
                </div>
                <AudioWave playing={isPlaying} />
                <p className="text-[#8A95A5] text-sm">Ouça a palavra. Tente entender sem ler.</p>
              </div>

              <div className="flex gap-3 w-full">
                <button
                  onClick={() => speak(card.wordEn, true)}
                  className="flex-1 h-12 rounded-xl border border-[#1E2A3A] text-[#C9A84C] hover:border-[#C9A84C]/40 transition-colors flex items-center justify-center gap-2 font-medium text-sm"
                >
                  <Volume2 className="w-4 h-4" /> Ouvir de novo
                </button>
                <button
                  onClick={advancePhase}
                  className="flex-1 h-12 rounded-xl font-bold text-white transition-colors text-sm"
                  style={{ background: '#C62828' }}
                >
                  Ver o card →
                </button>
              </div>
            </motion.div>
          )}

          {/* ── Phase 2: See Card (Front) ── */}
          {phase === 2 && (
            <motion.div
              key="p2"
              initial={{ opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -60 }}
              className="w-full flex flex-col items-center gap-6"
            >
              <div
                className="w-full rounded-3xl p-8 text-center flex flex-col items-center gap-4"
                style={{ background: '#111827', border: '1px solid #283593' }}
              >
                <div className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider" style={{ background: 'rgba(40,53,147,0.4)', color: '#8A95A5' }}>
                  {card.deckType}
                </div>
                <h2 className="text-5xl font-black" style={{ color: '#F0F0F0' }}>{card.wordEn}</h2>
                <p className="text-xl font-mono" style={{ color: '#C9A84C' }}>{card.phonetic}</p>

                <button
                  onClick={() => speak(card.wordEn)}
                  className="w-12 h-12 rounded-full flex items-center justify-center transition-colors"
                  style={{ background: 'rgba(201,168,76,0.12)', border: '1px solid rgba(201,168,76,0.3)' }}
                >
                  <Volume2 className="w-5 h-5" style={{ color: '#C9A84C' }} />
                </button>

                <div className="h-px w-full mt-2" style={{ background: '#1E2A3A' }} />
                <p className="text-sm animate-pulse" style={{ color: '#8A95A5' }}>Leia e tente traduzir mentalmente</p>
              </div>

              <button
                onClick={advancePhase}
                className="w-full h-12 rounded-xl font-bold text-white transition-colors"
                style={{ background: '#C62828' }}
              >
                Virar o card →
              </button>
            </motion.div>
          )}

          {/* ── Phase 3: Flipped (Back) ── */}
          {phase === 3 && (
            <motion.div
              key="p3"
              initial={{ rotateY: 90, opacity: 0 }}
              animate={{ rotateY: 0, opacity: 1 }}
              exit={{ opacity: 0, x: -60 }}
              transition={{ duration: 0.4 }}
              className="w-full flex flex-col items-center gap-6"
              style={{ perspective: '1000px' }}
            >
              <div
                className="w-full rounded-3xl p-8 text-center flex flex-col items-center gap-4"
                style={{ background: '#111827', border: '1px solid #C9A84C' }}
              >
                <p className="text-xs font-bold uppercase tracking-wider" style={{ color: '#8A95A5' }}>Tradução</p>
                <h2 className="text-4xl font-black" style={{ color: '#F5D17A' }}>{card.wordPt}</h2>

                <div className="w-full rounded-2xl p-4 mt-2" style={{ background: 'rgba(40,53,147,0.25)', border: '1px solid rgba(40,53,147,0.4)' }}>
                  <p className="text-base font-medium leading-snug mb-1.5" style={{ color: '#F0F0F0' }}>"{card.exampleSentence}"</p>
                  <p className="text-sm" style={{ color: '#8A95A5' }}>"{card.exampleSentencePt}"</p>
                  <button
                    onClick={() => speak(card.exampleSentence)}
                    className="mt-3 w-full flex items-center justify-center gap-2 text-xs py-2 rounded-xl transition-colors"
                    style={{ background: 'rgba(201,168,76,0.1)', color: '#C9A84C' }}
                  >
                    <Volume2 className="w-3 h-3" /> Ouvir o exemplo
                  </button>
                </div>

                {card.contextBadge && (
                  <div className="px-4 py-1.5 rounded-full text-xs font-semibold" style={{ background: 'rgba(201,168,76,0.12)', color: '#C9A84C', border: '1px solid rgba(201,168,76,0.3)' }}>
                    {card.contextBadge}
                  </div>
                )}
              </div>

              <button
                onClick={advancePhase}
                className="w-full h-12 rounded-xl font-bold text-white transition-colors"
                style={{ background: '#C62828' }}
              >
                Me Avaliar →
              </button>
            </motion.div>
          )}

          {/* ── Phase 4: Self-Assess ── */}
          {phase === 4 && (
            <motion.div
              key="p4"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="w-full flex flex-col items-center gap-6"
            >
              <div
                className="w-full rounded-3xl px-6 py-8 text-center"
                style={{ background: '#111827', border: '1px solid #1E2A3A' }}
              >
                <p className="text-sm font-semibold mb-1" style={{ color: '#8A95A5' }}>Como você foi?</p>
                <h3 className="text-2xl font-black mb-2" style={{ color: '#F5D17A' }}>{card.wordEn}</h3>
                <p className="text-base" style={{ color: '#C9A84C' }}>{card.wordPt}</p>
              </div>

              <div className="flex gap-3 w-full">
                <button
                  disabled={reviewing}
                  onClick={() => handleReview('hard')}
                  className="flex-1 py-4 rounded-2xl flex flex-col items-center gap-1 transition-colors font-bold text-sm disabled:opacity-50"
                  style={{ background: 'rgba(198,40,40,0.15)', border: '1px solid rgba(198,40,40,0.4)', color: '#E53935' }}
                >
                  <span className="text-2xl">😕</span>
                  <span>Difícil</span>
                </button>
                <button
                  disabled={reviewing}
                  onClick={() => handleReview('ok')}
                  className="flex-1 py-4 rounded-2xl flex flex-col items-center gap-1 transition-colors font-bold text-sm disabled:opacity-50"
                  style={{ background: 'rgba(201,168,76,0.12)', border: '1px solid rgba(201,168,76,0.4)', color: '#C9A84C' }}
                >
                  <span className="text-2xl">🙂</span>
                  <span>Ok</span>
                </button>
                <button
                  disabled={reviewing}
                  onClick={() => handleReview('easy')}
                  className="flex-1 py-4 rounded-2xl flex flex-col items-center gap-1 transition-colors font-bold text-sm disabled:opacity-50"
                  style={{ background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.3)', color: '#22c55e' }}
                >
                  <span className="text-2xl">✅</span>
                  <span>Fácil</span>
                </button>
              </div>

              <button
                onClick={() => speak(card.wordEn)}
                className="text-xs flex items-center gap-1.5 transition-colors"
                style={{ color: '#8A95A5' }}
              >
                <Volume2 className="w-3 h-3" /> Ouvir mais uma vez
              </button>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* Bottom safe area */}
      <div className="h-6 shrink-0" />
    </div>
  );
}
