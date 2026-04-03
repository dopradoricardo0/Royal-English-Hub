import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useSaveGameScore } from "@workspace/api-client-react";
import { useVoice } from "@/hooks/useVoice";
import { Mic, ArrowRight, Star, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Progress } from "@/components/ui/progress";

export default function GameScreen({ params }: { params: { id: string } }) {
  const { id } = params;
  const saveScoreMutation = useSaveGameScore();
  const { playAudio } = useVoice();

  // Simple mock game state
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  const maxRounds = 3;

  const handleAction = () => {
    // Simulate game action (e.g. recording voice, clicking answer)
    setIsRecording(true);
    setTimeout(() => {
      setIsRecording(false);
      setScore(s => s + Math.floor(Math.random() * 30) + 70); // Add 70-100 pts per round
      if (round < maxRounds) {
        setRound(r => r + 1);
      } else {
        setIsGameOver(true);
      }
    }, 1500);
  };

  const handleSaveScore = async () => {
    try {
      await saveScoreMutation.mutateAsync({
        data: {
          gameId: id,
          score: score,
          playerName: "Player" // Should come from context
        }
      });
      window.history.back();
    } catch (e) {
      console.error(e);
      window.history.back();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col pt-safe pb-safe">
      <div className="p-4 flex items-center justify-between border-b border-border">
        <Button variant="ghost" size="sm" onClick={() => window.history.back()}>← Sair</Button>
        <div className="font-bold text-sm uppercase tracking-wider text-primary">Game: {id}</div>
        <div className="font-bold text-sm flex items-center gap-1"><Star className="w-4 h-4 fill-primary text-primary" /> {score}</div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center relative">
        <AnimatePresence mode="wait">
          {!isGameOver ? (
            <motion.div 
              key="playing"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="w-full max-w-sm space-y-8"
            >
              <div className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
                Round {round} / {maxRounds}
              </div>
              
              <Card className="border-primary/20 bg-secondary/30">
                <CardContent className="p-8">
                  <h2 className="text-3xl font-bold mb-2">Example Phrase</h2>
                  <p className="text-muted-foreground">Say this out loud</p>
                </CardContent>
              </Card>

              <div className="flex justify-center">
                <button 
                  className={`w-24 h-24 rounded-full flex items-center justify-center transition-all ${isRecording ? 'bg-red-500 animate-pulse shadow-[0_0_30px_rgba(239,68,68,0.5)] scale-110' : 'bg-primary hover:bg-primary/90 hover:scale-105'}`}
                  onClick={handleAction}
                  disabled={isRecording}
                >
                  {isRecording ? <Loader2 className="w-10 h-10 text-white animate-spin" /> : <Mic className="w-10 h-10 text-primary-foreground" />}
                </button>
              </div>
              <p className="text-xs text-muted-foreground">Tap to simulate action</p>
            </motion.div>
          ) : (
            <motion.div 
              key="gameover"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full max-w-sm space-y-6"
            >
              <div className="text-6xl mb-4">🏆</div>
              <h2 className="text-3xl font-bold">Fim de Jogo!</h2>
              
              <Card className="border-primary/50 bg-primary/10">
                <CardContent className="p-6">
                  <p className="text-sm text-muted-foreground uppercase tracking-widest mb-2">Pontuação Final</p>
                  <p className="text-5xl font-black text-primary">{score}</p>
                </CardContent>
              </Card>

              <Button className="w-full h-14 text-lg" onClick={handleSaveScore} disabled={saveScoreMutation.isPending}>
                {saveScoreMutation.isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : "Salvar Pontuação"}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
