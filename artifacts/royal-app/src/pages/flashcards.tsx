import { useGetFlashcards, useReviewFlashcard } from "@workspace/api-client-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SpeakerButton } from "@/components/SpeakerButton";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, ArrowRight } from "lucide-react";
import { useUser } from "@/contexts/UserContext";
import { useVoice } from "@/hooks/useVoice";

export default function Flashcards() {
  const { hasGospelModule, hasKidsZone } = useUser();
  const { data: flashcards, isLoading } = useGetFlashcards();
  const reviewMutation = useReviewFlashcard();
  const { playAudio } = useVoice();
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState<1 | 2 | 3>(1); // 1: Listen, 2: Front, 3: Back

  if (isLoading) {
    return <div className="flex justify-center items-center min-h-screen"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!flashcards || flashcards.length === 0 || currentIndex >= flashcards.length) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-2xl font-bold mb-2">Tudo Feito! 🎉</h2>
        <p className="text-muted-foreground mb-6">Você revisou todos os seus flashcards por hoje.</p>
        <Button onClick={() => window.location.href = "/home"}>Voltar ao Início</Button>
      </div>
    );
  }

  const card = flashcards[currentIndex];

  const handleNextPhase = () => {
    if (phase === 1) {
      setPhase(2);
      playAudio(card.wordEn);
    } else if (phase === 2) {
      setPhase(3);
    }
  };

  const handleReview = async (difficulty: 'easy' | 'ok' | 'hard') => {
    try {
      await reviewMutation.mutateAsync({ 
        data: { difficulty } 
      });
    } catch (e) {
      console.error(e);
    }
    setCurrentIndex(prev => prev + 1);
    setPhase(1);
    if (currentIndex + 1 < flashcards.length) {
      playAudio(flashcards[currentIndex + 1].wordEn);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col pt-safe pb-safe">
      {/* Top Progress */}
      <div className="p-4 flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => window.history.back()}>← Voltar</Button>
        <div className="text-sm text-muted-foreground font-medium">
          {currentIndex + 1} / {flashcards.length}
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6 relative">
        <AnimatePresence mode="wait">
          {phase === 1 && (
            <motion.div 
              key="phase1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center text-center w-full"
            >
              <div className="h-32 flex items-center justify-center gap-2 mb-8">
                {[1,2,3,4,5].map(i => (
                  <motion.div 
                    key={i}
                    className="w-3 bg-primary rounded-full"
                    animate={{ height: ["20%", "100%", "20%"] }}
                    transition={{ repeat: Infinity, duration: 1, delay: i * 0.1 }}
                    style={{ height: "20%" }}
                  />
                ))}
              </div>
              <h2 className="text-xl font-bold mb-2">Ouça primeiro.</h2>
              <p className="text-muted-foreground mb-12">Tente entender sem ler.</p>
              
              <div className="flex gap-4">
                <SpeakerButton text={card.wordEn} size="lg" />
                <Button size="lg" className="h-14 rounded-full px-8" onClick={handleNextPhase}>
                  Ver o card <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </div>
            </motion.div>
          )}

          {(phase === 2 || phase === 3) && (
            <motion.div 
              key="phase23"
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -100, opacity: 0 }}
              className="w-full max-w-sm"
              style={{ perspective: 1000 }}
            >
              <motion.div
                className="w-full h-[400px] relative preserve-3d cursor-pointer"
                animate={{ rotateY: phase === 3 ? 180 : 0 }}
                transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
                onClick={() => phase === 2 && setPhase(3)}
              >
                {/* Front */}
                <Card className="absolute inset-0 backface-hidden flex flex-col items-center justify-center p-8 text-center border-primary/20 bg-gradient-to-b from-card to-card/50">
                  <SpeakerButton text={card.wordEn} className="absolute top-4 right-4" />
                  <div className="absolute top-4 left-4 text-xs font-bold text-muted-foreground uppercase tracking-wider bg-secondary px-2 py-1 rounded">
                    {card.deckType}
                  </div>
                  
                  <h2 className="text-4xl font-bold mb-4">{card.wordEn}</h2>
                  <p className="text-xl text-primary font-mono mb-8">{card.phonetic}</p>
                  
                  <p className="text-sm text-muted-foreground absolute bottom-8 animate-pulse">
                    Toque para virar
                  </p>
                </Card>

                {/* Back */}
                <Card className="absolute inset-0 backface-hidden flex flex-col items-center justify-center p-8 text-center border-primary/50 bg-card" style={{ transform: 'rotateY(180deg)' }}>
                  <h2 className="text-3xl font-bold mb-6 text-primary">{card.wordPt}</h2>
                  
                  <div className="bg-secondary/50 p-4 rounded-xl w-full mb-6 relative">
                    <p className="text-lg font-medium mb-2 leading-tight">"{card.exampleSentence}"</p>
                    <p className="text-sm text-muted-foreground">"{card.exampleSentencePt}"</p>
                    <SpeakerButton text={card.exampleSentence} size="sm" className="absolute -top-3 -right-3" />
                  </div>
                  
                  <div className="text-xs bg-primary/10 text-primary px-3 py-1 rounded-full font-medium">
                    {card.contextBadge}
                  </div>
                </Card>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Actions */}
      <div className="p-6">
        {phase === 3 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-3 justify-center"
          >
            <Button variant="outline" size="lg" className="flex-1 h-14 border-red-500/30 hover:bg-red-500/10 hover:text-red-500" onClick={() => handleReview('hard')}>
              😕 Difícil
            </Button>
            <Button variant="outline" size="lg" className="flex-1 h-14 border-yellow-500/30 hover:bg-yellow-500/10 hover:text-yellow-500" onClick={() => handleReview('ok')}>
              🙂 Ok
            </Button>
            <Button variant="outline" size="lg" className="flex-1 h-14 border-green-500/30 hover:bg-green-500/10 hover:text-green-500" onClick={() => handleReview('easy')}>
              ✅ Fácil
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
