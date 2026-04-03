import { useState, useRef, useEffect } from "react";
import { useGetSimulations, useSaveSimulationScore } from "@workspace/api-client-react";
import { useUser } from "@/contexts/UserContext";
import { useVoice } from "@/hooks/useVoice";
import { SpeakerButton } from "@/components/SpeakerButton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Mic, ArrowRight, PlayCircle, Info } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Progress } from "@/components/ui/progress";

export default function Simulation() {
  const { profile } = useUser();
  const { data: scenarios, isLoading } = useGetSimulations();
  const saveScoreMutation = useSaveSimulationScore();
  const { playAudio } = useVoice();

  const [selectedScenarioId, setSelectedScenarioId] = useState<string | null>(null);
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [showScore, setShowScore] = useState(false);
  const [scores, setScores] = useState({ fluency: 0, pronunciation: 0, vocabulary: 0, specific: 0 });

  const scenario = scenarios?.find(s => s.id === selectedScenarioId);

  const startSimulation = (id: string) => {
    setSelectedScenarioId(id);
    setCurrentStageIndex(0);
    setShowScore(false);
  };

  const handleNextStage = () => {
    if (!scenario) return;
    if (currentStageIndex < scenario.stages.length - 1) {
      setCurrentStageIndex(prev => prev + 1);
    } else {
      // Generate random scores 70-95
      setScores({
        fluency: Math.floor(Math.random() * 26) + 70,
        pronunciation: Math.floor(Math.random() * 26) + 70,
        vocabulary: Math.floor(Math.random() * 26) + 70,
        specific: Math.floor(Math.random() * 26) + 70,
      });
      setShowScore(true);
    }
  };

  const handleSaveScore = async () => {
    if (!scenario) return;
    try {
      await saveScoreMutation.mutateAsync({
        data: {
          fluencyScore: scores.fluency,
          pronunciationScore: scores.pronunciation,
          vocabularyScore: scores.vocabulary,
          specificScore: scores.specific,
          durationSeconds: 120 // fake duration
        }
      });
      setSelectedScenarioId(null);
    } catch (e) {
      console.error(e);
      setSelectedScenarioId(null); // Return to list even if fails
    }
  };

  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  // LIST VIEW
  if (!selectedScenarioId) {
    return (
      <div className="pb-24 pt-6 px-4 space-y-6">
        <h1 className="text-2xl font-bold mb-2">Simulação de Conversa</h1>
        <p className="text-muted-foreground mb-6">Pratique conversação em cenários reais com IA.</p>
        
        <div className="grid gap-4">
          {scenarios?.map(s => (
            <Card key={s.id} className="cursor-pointer hover:border-primary/50 transition-all" onClick={() => startSimulation(s.id)}>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="text-4xl">{s.emoji}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-lg">{s.title}</h3>
                    <span className="text-xs bg-secondary px-2 py-0.5 rounded-full">{s.accent === 'american' ? '🇺🇸' : s.accent === 'british' ? '🇬🇧' : s.accent === 'australian' ? '🇦🇺' : s.accent === 'irish' ? '🇮🇪' : s.accent === 'canadian' ? '🇨🇦' : '🌐'}</span>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-1">{s.contextPt}</p>
                </div>
                <PlayCircle className="w-6 h-6 text-primary" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // ACTIVE SIMULATION VIEW
  if (scenario && !showScore) {
    return (
      <div className="fixed inset-0 z-50 bg-background flex flex-col pt-safe pb-safe">
        <div className="p-4 flex items-center justify-between border-b border-border">
          <Button variant="ghost" size="sm" onClick={() => setSelectedScenarioId(null)}>← Sair</Button>
          <div className="font-bold text-sm">{scenario.title}</div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          <Card className="bg-secondary/30 border-primary/20">
            <CardContent className="p-4">
              <p className="text-sm mb-2">{scenario.contextPt}</p>
              <div className="flex items-start gap-2 bg-primary/10 p-3 rounded-lg border border-primary/20">
                <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <p className="text-xs text-primary/90">{scenario.culturalTipPt}</p>
              </div>
            </CardContent>
          </Card>

          <div>
            <h3 className="text-sm font-bold text-muted-foreground mb-3 uppercase tracking-wider">Vocabulário Útil</h3>
            <div className="flex flex-wrap gap-2">
              {scenario.vocabPanel.map((word, i) => (
                <div key={i} className="bg-secondary px-3 py-1.5 rounded-full flex items-center gap-2 border border-border">
                  <span className="text-sm font-medium">{word}</span>
                  <button onClick={() => playAudio(word, scenario.accent || 'american')} className="text-primary hover:text-primary/70">
                    <PlayCircle className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-6 text-center mt-8 relative overflow-hidden">
            <div className="text-xs font-bold text-primary mb-4 tracking-widest uppercase">
              Estágio {currentStageIndex + 1}: {scenario.stages[currentStageIndex]}
            </div>
            
            {currentStageIndex === 0 && (
              <div className="mb-6">
                <p className="text-lg font-medium mb-4">"{scenario.openingLine}"</p>
                <SpeakerButton text={scenario.openingLine} accent={scenario.accent || 'american'} className="mx-auto" />
              </div>
            )}

            <div className="flex justify-center mt-8">
              <button 
                className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${isRecording ? 'bg-red-500 animate-pulse shadow-[0_0_20px_rgba(239,68,68,0.5)]' : 'bg-primary hover:bg-primary/90'}`}
                onMouseDown={() => setIsRecording(true)}
                onMouseUp={() => setIsRecording(false)}
                onMouseLeave={() => setIsRecording(false)}
                onTouchStart={() => setIsRecording(true)}
                onTouchEnd={() => setIsRecording(false)}
              >
                <Mic className={`w-8 h-8 ${isRecording ? 'text-white' : 'text-primary-foreground'}`} />
              </button>
            </div>
            <p className="text-xs text-muted-foreground mt-4">Pressione para falar</p>
          </div>
        </div>

        <div className="p-4 border-t border-border">
          <Button className="w-full h-12" onClick={handleNextStage}>
            {currentStageIndex < scenario.stages.length - 1 ? 'Próximo Estágio →' : 'Finalizar Conversa'}
          </Button>
        </div>
      </div>
    );
  }

  // SCORE VIEW
  if (scenario && showScore) {
    return (
      <div className="fixed inset-0 z-50 bg-background flex flex-col pt-safe pb-safe items-center justify-center p-6">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full max-w-sm space-y-6">
          <div className="text-center mb-8">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-2xl font-bold">Simulação Concluída!</h2>
            <p className="text-muted-foreground">Aqui está o seu feedback.</p>
          </div>

          <Card>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium"><span>Fluência</span><span>{scores.fluency}%</span></div>
                <Progress value={scores.fluency} className="h-2" indicatorClassName="bg-blue-500" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium"><span>Pronúncia</span><span>{scores.pronunciation}%</span></div>
                <Progress value={scores.pronunciation} className="h-2" indicatorClassName="bg-green-500" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium"><span>Vocabulário</span><span>{scores.vocabulary}%</span></div>
                <Progress value={scores.vocabulary} className="h-2" indicatorClassName="bg-purple-500" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium"><span>{scenario.specificMetricPt}</span><span>{scores.specific}%</span></div>
                <Progress value={scores.specific} className="h-2" indicatorClassName="bg-primary" />
              </div>
            </CardContent>
          </Card>

          <Button className="w-full h-14 text-lg" onClick={handleSaveScore} disabled={saveScoreMutation.isPending}>
            {saveScoreMutation.isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : "Salvar Pontuação"}
          </Button>
        </motion.div>
      </div>
    );
  }

  return null;
}
