import { useState, useRef } from "react";
import { useUser } from "@/contexts/UserContext";
import { useVoice } from "@/hooks/useVoice";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Volume2, RotateCcw, Star, CheckCircle2, XCircle } from "lucide-react";

console.log("Royal App — microfone ativo, Kids Zone Royal ✓");

// ─── Data ───────────────────────────────────────────────
const VOCAB_CARDS = [
  { emoji: '🐶', english: 'dog', portuguese: 'cachorro' },
  { emoji: '🐱', english: 'cat', portuguese: 'gato' },
  { emoji: '🐘', english: 'elephant', portuguese: 'elefante' },
  { emoji: '🦁', english: 'lion', portuguese: 'leão' },
  { emoji: '🐬', english: 'dolphin', portuguese: 'golfinho' },
  { emoji: '🍎', english: 'apple', portuguese: 'maçã' },
  { emoji: '🍌', english: 'banana', portuguese: 'banana' },
  { emoji: '🎨', english: 'red', portuguese: 'vermelho' },
  { emoji: '💙', english: 'blue', portuguese: 'azul' },
  { emoji: '💚', english: 'green', portuguese: 'verde' },
  { emoji: '1️⃣', english: 'one', portuguese: 'um' },
  { emoji: '2️⃣', english: 'two', portuguese: 'dois' },
  { emoji: '3️⃣', english: 'three', portuguese: 'três' },
];

const KIDS_SENTENCES = [
  { words: ['I', 'have', 'a', 'cat'], translation: 'Eu tenho um gato' },
  { words: ['She', 'is', 'happy'], translation: 'Ela está feliz' },
  { words: ['We', 'love', 'school'], translation: 'Nós amamos a escola' },
  { words: ['The', 'dog', 'is', 'big'], translation: 'O cachorro é grande' },
  { words: ['I', 'like', 'ice', 'cream'], translation: 'Eu gosto de sorvete' },
];

const SONGS = [
  {
    title: 'Twinkle Twinkle Little Star',
    emoji: '⭐',
    lines: [
      { en: 'Twinkle, twinkle, little star,', pt: 'Brilha, brilha, estrelinha,' },
      { en: 'How I wonder what you are!', pt: 'Como me pergunto o que você é!' },
      { en: 'Up above the world so high,', pt: 'Lá no alto do mundo,' },
      { en: 'Like a diamond in the sky.', pt: 'Como um diamante no céu.' },
      { en: 'Twinkle, twinkle, little star,', pt: 'Brilha, brilha, estrelinha,' },
      { en: 'How I wonder what you are!', pt: 'Como me pergunto o que você é!' },
    ],
  },
  {
    title: 'Head, Shoulders, Knees and Toes',
    emoji: '🕺',
    lines: [
      { en: 'Head, shoulders, knees and toes,', pt: 'Cabeça, ombros, joelhos e pés,' },
      { en: 'Knees and toes!', pt: 'Joelhos e pés!' },
      { en: 'Eyes and ears and mouth and nose,', pt: 'Olhos e ouvidos e boca e nariz,' },
      { en: 'Head, shoulders, knees and toes,', pt: 'Cabeça, ombros, joelhos e pés,' },
      { en: 'Knees and toes!', pt: 'Joelhos e pés!' },
    ],
  },
  {
    title: "Old MacDonald Had a Farm",
    emoji: '🐄',
    lines: [
      { en: "Old MacDonald had a farm,", pt: 'O Velho MacDonald tinha uma fazenda,' },
      { en: "E-I-E-I-O!", pt: 'E-I-E-I-O!' },
      { en: "And on that farm he had a cow,", pt: 'E nessa fazenda tinha uma vaca,' },
      { en: "E-I-E-I-O!", pt: 'E-I-E-I-O!' },
      { en: "With a moo-moo here and a moo-moo there,", pt: 'Com mu-mu aqui e mu-mu ali,' },
      { en: "Old MacDonald had a farm, E-I-E-I-O!", pt: 'O Velho MacDonald tinha uma fazenda, E-I-E-I-O!' },
    ],
  },
];

const GOSPEL_VERSES = [
  { en: 'God loves you.', pt: 'Deus te ama.', ref: 'João 3:16' },
  { en: 'Jesus is my friend.', pt: 'Jesus é meu amigo.', ref: 'Provérbios 17:17' },
  { en: 'Be kind to others.', pt: 'Seja gentil com os outros.', ref: 'Efésios 4:32' },
  { en: 'I can do all things.', pt: 'Eu posso fazer todas as coisas.', ref: 'Filipenses 4:13' },
  { en: 'Trust in the Lord.', pt: 'Confie no Senhor.', ref: 'Provérbios 3:5' },
];

// ─── TTS helper ───
function speakLine(text: string) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  u.rate = 0.85;
  window.speechSynthesis.speak(u);
}

// ─── Confetti ───
function Confetti() {
  const colors = ['#C9A84C', '#C62828', '#283593', '#F5D17A', '#E53935'];
  return (
    <div className="fixed inset-0 pointer-events-none z-[300] overflow-hidden">
      {Array.from({ length: 30 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-3 h-3 rounded-sm"
          style={{
            left: `${Math.random() * 100}%`,
            top: '-10%',
            background: colors[Math.floor(Math.random() * colors.length)],
            rotate: Math.random() * 360,
          }}
          animate={{
            top: '110%',
            rotate: [0, 360],
            opacity: [1, 1, 0],
          }}
          transition={{
            duration: 2 + Math.random() * 2,
            delay: Math.random() * 1,
            ease: 'easeIn',
          }}
        />
      ))}
    </div>
  );
}

// ─── Adventure 1: Palavras & Sons ───
function VocabAdventure({ onBack }: { onBack: () => void }) {
  const [idx, setIdx] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [stars, setStars] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const card = VOCAB_CARDS[idx];
  const done = idx >= VOCAB_CARDS.length;

  function handleKnow() {
    setStars(s => s + 1);
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 2500);
    next();
  }

  function next() {
    setShowAnswer(false);
    setIdx(i => i + 1);
  }

  if (done) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center px-6">
        <div className="text-6xl">🏆</div>
        <h2 className="text-2xl font-black" style={{ color: '#F5D17A' }}>Incrível!</h2>
        <div className="flex gap-1">
          {Array.from({ length: Math.min(stars, 3) }).map((_, i) => (
            <Star key={i} className="w-8 h-8 fill-[#C9A84C] text-[#C9A84C]" />
          ))}
        </div>
        <p style={{ color: '#8A95A5' }}>Você conhecia {stars} de {VOCAB_CARDS.length} palavras!</p>
        <button onClick={onBack} className="h-12 px-8 rounded-xl font-bold text-white" style={{ background: '#C62828' }}>
          Voltar às Aventuras
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 pt-6 px-4">
      {showConfetti && <Confetti />}
      <div className="flex items-center justify-between w-full">
        <span className="text-xs font-medium" style={{ color: '#8A95A5' }}>{idx + 1} / {VOCAB_CARDS.length}</span>
        <div className="flex items-center gap-1">
          <Star className="w-4 h-4 fill-[#C9A84C] text-[#C9A84C]" />
          <span className="font-bold text-sm" style={{ color: '#C9A84C' }}>{stars}</span>
        </div>
      </div>

      <motion.div
        key={idx}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full rounded-3xl p-8 text-center"
        style={{ background: '#111827', border: '1px solid #1E2A3A' }}
      >
        <div className="text-8xl mb-6">{card.emoji}</div>
        <AnimatePresence>
          {showAnswer ? (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <p className="text-3xl font-black mb-2" style={{ color: '#F5D17A' }}>{card.english}</p>
              <p className="text-base" style={{ color: '#8A95A5' }}>{card.portuguese}</p>
              <button
                onClick={() => speakLine(card.english)}
                className="mt-4 flex items-center gap-2 mx-auto px-4 py-2 rounded-xl text-sm font-medium"
                style={{ background: 'rgba(201,168,76,0.12)', color: '#C9A84C', border: '1px solid rgba(201,168,76,0.3)' }}
              >
                <Volume2 className="w-4 h-4" /> Ouvir de novo
              </button>
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <p className="text-base" style={{ color: '#8A95A5' }}>O que é isso em inglês?</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {!showAnswer ? (
        <button
          onClick={() => { setShowAnswer(true); speakLine(card.english); }}
          className="w-full h-14 rounded-xl font-bold text-white text-lg"
          style={{ background: '#C62828' }}
        >
          Revelar e Ouvir 🔊
        </button>
      ) : (
        <div className="flex gap-3 w-full">
          <button onClick={next} className="flex-1 h-12 rounded-xl font-bold transition-colors" style={{ background: 'rgba(198,40,40,0.15)', color: '#E53935', border: '1px solid rgba(198,40,40,0.3)' }}>
            Ainda não sei
          </button>
          <button onClick={handleKnow} className="flex-1 h-12 rounded-xl font-bold text-white transition-colors" style={{ background: '#C62828' }}>
            Eu sei! ⭐
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Adventure 2: Monte a Frase ───
function SentenceAdventure({ onBack }: { onBack: () => void }) {
  const [sentIdx, setSentIdx] = useState(0);
  const [stars, setStars] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const sentence = KIDS_SENTENCES[sentIdx];
  const done = sentIdx >= KIDS_SENTENCES.length;

  const scrambled = useRef([...sentence.words].sort(() => Math.random() - 0.5)).current;
  const [available, setAvailable] = useState(() => [...sentence.words].sort(() => Math.random() - 0.5));
  const [built, setBuilt] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);

  const isCorrect = built.length === sentence.words.length &&
    sentence.words.every((w, i) => built[i]?.toLowerCase() === w.toLowerCase());

  function addWord(word: string, i: number) {
    if (checked) return;
    setBuilt(p => [...p, word]);
    setAvailable(p => p.filter((_, j) => j !== i));
  }
  function removeWord(i: number) {
    if (checked) return;
    const w = built[i];
    setBuilt(p => p.filter((_, j) => j !== i));
    setAvailable(p => [...p, w]);
  }
  function reset() {
    setBuilt([]);
    setAvailable([...sentence.words].sort(() => Math.random() - 0.5));
    setChecked(false);
  }
  function nextSentence() {
    if (isCorrect) {
      setStars(s => s + 1);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 2500);
    }
    setSentIdx(i => i + 1);
    setBuilt([]);
    setAvailable([...KIDS_SENTENCES[sentIdx + 1]?.words ?? []].sort(() => Math.random() - 0.5));
    setChecked(false);
  }

  if (done) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center px-6">
        <div className="text-6xl">🎉</div>
        <h2 className="text-2xl font-black" style={{ color: '#F5D17A' }}>Você ganhou</h2>
        <div className="flex gap-2">
          {Array.from({ length: Math.min(stars, 3) }).map((_, i) => (
            <Star key={i} className="w-10 h-10 fill-[#C9A84C] text-[#C9A84C]" />
          ))}
          <span className="text-3xl font-black ml-2" style={{ color: '#C9A84C' }}>{stars}</span>
        </div>
        <p style={{ color: '#8A95A5' }}>estrelas de {KIDS_SENTENCES.length} frases!</p>
        <button onClick={onBack} className="h-12 px-8 rounded-xl font-bold text-white" style={{ background: '#C62828' }}>
          Voltar
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 pt-4 px-4">
      {showConfetti && <Confetti />}
      <div className="flex justify-between items-center">
        <span className="text-xs" style={{ color: '#8A95A5' }}>{sentIdx + 1} / {KIDS_SENTENCES.length}</span>
        <div className="flex gap-1 items-center">
          <Star className="w-4 h-4 fill-[#C9A84C] text-[#C9A84C]" />
          <span className="font-bold text-sm" style={{ color: '#C9A84C' }}>{stars}</span>
        </div>
      </div>

      <div className="rounded-2xl p-4 text-center" style={{ background: '#111827', border: '1px solid #1E2A3A' }}>
        <p className="text-sm mb-1" style={{ color: '#8A95A5' }}>Monte a frase:</p>
        <p className="font-bold text-lg" style={{ color: '#F5D17A' }}>{sentence.translation}</p>
        <p className="text-xs mt-1" style={{ color: '#8A95A5' }}>💡 Começa com "{sentence.words[0]}"</p>
      </div>

      {/* Drop zone */}
      <div
        className="min-h-14 rounded-2xl border-2 border-dashed p-3 flex flex-wrap gap-2"
        style={{ borderColor: checked ? (isCorrect ? '#22c55e' : '#C62828') : '#283593' }}
      >
        {built.length === 0 && <span className="text-xs w-full text-center self-center" style={{ color: '#8A95A5' }}>Toque nas palavras →</span>}
        {built.map((w, i) => (
          <motion.button key={`${w}-${i}`} initial={{ scale: 0 }} animate={{ scale: 1 }}
            onClick={() => removeWord(i)}
            className="px-3 py-1.5 rounded-xl text-sm font-bold"
            style={{ background: 'rgba(40,53,147,0.4)', color: '#F5D17A', border: '1px solid rgba(40,53,147,0.6)' }}>
            {w}
          </motion.button>
        ))}
      </div>

      {/* Word bank */}
      <div className="flex flex-wrap gap-2 justify-center">
        {available.map((w, i) => (
          <motion.button key={`${w}-${i}`} initial={{ scale: 0.8 }} animate={{ scale: 1 }} whileTap={{ scale: 0.9 }}
            onClick={() => addWord(w, i)}
            className="px-4 py-2 rounded-xl text-sm font-medium"
            style={{ background: '#111827', border: '1px solid #1E2A3A', color: '#F0F0F0' }}>
            {w}
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {checked && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
            <div className="rounded-2xl p-4 flex items-center gap-3"
              style={{ background: isCorrect ? 'rgba(34,197,94,0.12)' : 'rgba(198,40,40,0.12)', border: `1px solid ${isCorrect ? 'rgba(34,197,94,0.4)' : 'rgba(198,40,40,0.4)'}` }}>
              {isCorrect ? <CheckCircle2 className="w-5 h-5 text-[#22c55e] shrink-0" /> : <XCircle className="w-5 h-5 text-[#E53935] shrink-0" />}
              <p className="font-bold text-sm" style={{ color: isCorrect ? '#22c55e' : '#E53935' }}>
                {isCorrect ? '✨ Perfeito! Ordem correta!' : `💡 Certo: "${sentence.words.join(' ')}"`}
              </p>
            </div>
            <div className="flex gap-3">
              {!isCorrect && (
                <button onClick={reset} className="flex-1 h-12 rounded-xl font-bold transition-colors flex items-center justify-center gap-2" style={{ background: '#111827', border: '1px solid #1E2A3A', color: '#8A95A5' }}>
                  <RotateCcw className="w-4 h-4" /> Tentar de novo
                </button>
              )}
              <button onClick={nextSentence} className="flex-1 h-12 rounded-xl font-bold text-white" style={{ background: '#C62828' }}>
                {sentIdx < KIDS_SENTENCES.length - 1 ? 'Próxima →' : 'Ver resultado!'}
              </button>
            </div>
          </motion.div>
        )}
        {!checked && built.length === sentence.words.length && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <button onClick={() => setChecked(true)} className="w-full h-12 rounded-xl font-bold text-white" style={{ background: '#C62828' }}>
              Verificar ✓
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Adventure 3: Cante em Inglês ───
function SongsAdventure({ onBack: _ }: { onBack: () => void }) {
  const [songIdx, setSongIdx] = useState<number | null>(null);
  const [playingLine, setPlayingLine] = useState<number | null>(null);
  const [isPlayingAll, setIsPlayingAll] = useState(false);

  const song = songIdx !== null ? SONGS[songIdx] : null;

  async function playAll() {
    if (!song) return;
    setIsPlayingAll(true);
    for (let i = 0; i < song.lines.length; i++) {
      setPlayingLine(i);
      speakLine(song.lines[i].en);
      await new Promise(r => setTimeout(r, 2200));
    }
    setPlayingLine(null);
    setIsPlayingAll(false);
  }

  if (songIdx !== null && song) {
    return (
      <div className="px-4 pt-4 space-y-4">
        <div className="flex items-center gap-3">
          <button onClick={() => { window.speechSynthesis?.cancel(); setSongIdx(null); setIsPlayingAll(false); setPlayingLine(null); }}
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: '#111827', border: '1px solid #1E2A3A' }}>
            <ArrowLeft className="w-4 h-4" style={{ color: '#8A95A5' }} />
          </button>
          <h2 className="font-black text-base" style={{ color: '#F5D17A' }}>{song.emoji} {song.title}</h2>
        </div>

        <button onClick={playAll} disabled={isPlayingAll}
          className="w-full h-12 rounded-xl font-bold text-white transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
          style={{ background: '#283593' }}>
          <Volume2 className="w-4 h-4" /> {isPlayingAll ? 'Tocando...' : 'Ouvir tudo'}
        </button>

        <div className="space-y-2">
          {song.lines.map((line, i) => (
            <motion.div
              key={i}
              className="rounded-2xl p-4"
              style={{ background: playingLine === i ? 'rgba(40,53,147,0.4)' : '#111827', border: `1px solid ${playingLine === i ? '#283593' : '#1E2A3A'}` }}
              animate={playingLine === i ? { scale: [1, 1.02, 1] } : {}}
              transition={{ repeat: Infinity, duration: 0.8 }}
            >
              <div className="flex items-center gap-3">
                <button onClick={() => speakLine(line.en)}
                  className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                  style={{ background: 'rgba(201,168,76,0.15)', border: '1px solid rgba(201,168,76,0.3)' }}>
                  <Volume2 className="w-3.5 h-3.5" style={{ color: '#C9A84C' }} />
                </button>
                <div>
                  <p className="font-semibold text-sm" style={{ color: '#F0F0F0' }}>{line.en}</p>
                  <p className="text-xs" style={{ color: '#8A95A5' }}>{line.pt}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pt-4 space-y-4">
      <p className="text-sm" style={{ color: '#8A95A5' }}>Escolha uma música para cantar:</p>
      {SONGS.map((s, i) => (
        <button key={i} onClick={() => setSongIdx(i)}
          className="w-full p-5 rounded-2xl text-left transition-colors"
          style={{ background: '#111827', border: '1px solid #1E2A3A' }}>
          <div className="flex items-center gap-4">
            <span className="text-4xl">{s.emoji}</span>
            <div>
              <p className="font-bold" style={{ color: '#F0F0F0' }}>{s.title}</p>
              <p className="text-xs" style={{ color: '#8A95A5' }}>{s.lines.length} linhas</p>
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}

// ─── Adventure 4: Versículos ───
function GospelAdventure({ onBack: _ }: { onBack: () => void }) {
  return (
    <div className="px-4 pt-4 space-y-4">
      <p className="text-sm mb-2" style={{ color: '#8A95A5' }}>Versículos simples em inglês para crianças:</p>
      {GOSPEL_VERSES.map((v, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className="rounded-3xl p-6"
          style={{ background: '#111827', border: '1px solid #C9A84C' }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <p className="text-xl font-black mb-2" style={{ color: '#F0F0F0' }}>"{v.en}"</p>
              <p className="text-sm mb-3" style={{ color: '#8A95A5' }}>"{v.pt}"</p>
              <span className="text-xs font-semibold px-2 py-1 rounded-full"
                style={{ background: 'rgba(201,168,76,0.12)', color: '#C9A84C', border: '1px solid rgba(201,168,76,0.3)' }}>
                {v.ref}
              </span>
            </div>
            <button
              onClick={() => speakLine(v.en)}
              className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
              style={{ background: 'rgba(201,168,76,0.15)', border: '1px solid rgba(201,168,76,0.3)' }}
            >
              <Volume2 className="w-4 h-4" style={{ color: '#C9A84C' }} />
            </button>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

// ─── Adventures hub ───
const ADVENTURES = [
  { id: 'vocab', emoji: '🔤', title: 'Palavras & Sons', desc: 'Aprenda vocabulário ouvindo e falando', stars: 3 },
  { id: 'sentences', emoji: '🧩', title: 'Monte a Frase', desc: 'Organize palavras na ordem certa', stars: 3 },
  { id: 'songs', emoji: '🎵', title: 'Cante em Inglês', desc: 'Músicas infantis clássicas com letra', stars: 3 },
  { id: 'gospel', emoji: '✝️', title: 'Versículos Gospel', desc: 'Palavras de Deus em inglês', stars: 3 },
] as const;

type AdventureId = typeof ADVENTURES[number]['id'];

// ─── Main Kids Component ───
export default function Kids() {
  const { hasKidsZone } = useUser();
  const [activeAdventure, setActiveAdventure] = useState<AdventureId | null>(null);
  const [kidsStars, setKidsStars] = useState(0);

  if (!hasKidsZone) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center" style={{ background: '#0A0F1E' }}>
        <div className="text-5xl">👑</div>
        <h2 className="text-xl font-black" style={{ color: '#F5D17A' }}>Kids Zone</h2>
        <p style={{ color: '#8A95A5' }}>Ative a Kids Zone nas configurações do seu perfil para acessar esta seção.</p>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" style={{ background: '#0A0F1E', maxWidth: '28rem', margin: '0 auto', left: 0, right: 0 }}>

      {/* Header */}
      <div className="sticky top-0 z-10 px-4 py-3 flex items-center justify-between" style={{ background: '#0A0F1E', borderBottom: '1px solid #1E2A3A' }}>
        <button
          onClick={() => {
            if (activeAdventure) { window.speechSynthesis?.cancel(); setActiveAdventure(null); }
            else window.history.back();
          }}
          className="flex items-center gap-2 text-sm font-medium transition-colors"
          style={{ color: '#C9A84C' }}
        >
          <ArrowLeft className="w-4 h-4" />
          {activeAdventure ? 'Aventuras' : 'Home'}
        </button>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full" style={{ background: 'rgba(201,168,76,0.12)', border: '1px solid rgba(201,168,76,0.3)' }}>
          <Star className="w-4 h-4 fill-[#C9A84C] text-[#C9A84C]" />
          <span className="font-bold text-sm" style={{ color: '#C9A84C' }}>{kidsStars} estrelas</span>
        </div>
      </div>

      <AnimatePresence mode="wait">

        {/* Hub */}
        {!activeAdventure && (
          <motion.div
            key="hub"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            className="px-4 pb-16"
          >
            {/* Title */}
            <div className="text-center py-8">
              <h1 className="text-3xl font-black mb-1" style={{ color: '#C9A84C' }}>Kids Zone 👑</h1>
              <p className="text-base font-medium" style={{ color: '#F5D17A' }}>Aprenda inglês brincando!</p>
            </div>

            {/* Adventures grid */}
            <div className="grid grid-cols-2 gap-4">
              {ADVENTURES.map((adv, i) => (
                <motion.button
                  key={adv.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setActiveAdventure(adv.id)}
                  className="p-5 rounded-2xl text-left flex flex-col gap-3 transition-colors"
                  style={{ background: '#111827', border: '2px solid #C9A84C' }}
                >
                  <span className="text-4xl">{adv.emoji}</span>
                  <div>
                    <p className="font-black text-sm leading-tight" style={{ color: '#F5D17A' }}>{adv.title}</p>
                    <p className="text-xs mt-1" style={{ color: '#8A95A5' }}>{adv.desc}</p>
                  </div>
                  <div className="flex gap-0.5">
                    {Array.from({ length: adv.stars }).map((_, j) => (
                      <Star key={j} className="w-3.5 h-3.5 fill-[#C9A84C] text-[#C9A84C]" />
                    ))}
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Active adventure */}
        {activeAdventure && (
          <motion.div
            key={activeAdventure}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 30 }}
            className="pb-16"
          >
            {/* Adventure header */}
            <div className="px-4 py-4 text-center" style={{ borderBottom: '1px solid #1E2A3A' }}>
              <h2 className="text-xl font-black" style={{ color: '#F5D17A' }}>
                {ADVENTURES.find(a => a.id === activeAdventure)?.emoji}{' '}
                {ADVENTURES.find(a => a.id === activeAdventure)?.title}
              </h2>
            </div>

            {activeAdventure === 'vocab' && <VocabAdventure onBack={() => setActiveAdventure(null)} />}
            {activeAdventure === 'sentences' && <SentenceAdventure onBack={() => setActiveAdventure(null)} />}
            {activeAdventure === 'songs' && <SongsAdventure onBack={() => setActiveAdventure(null)} />}
            {activeAdventure === 'gospel' && <GospelAdventure onBack={() => setActiveAdventure(null)} />}
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
