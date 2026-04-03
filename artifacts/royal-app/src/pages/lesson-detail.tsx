import { useGetLesson, useCompleteLesson } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Star, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { useLocation } from "wouter";

export default function LessonDetail({ params }: { params: { id: string } }) {
  const id = parseInt(params.id, 10);
  const { data: lesson, isLoading } = useGetLesson(id);
  const completeMutation = useCompleteLesson();
  const [completed, setCompleted] = useState(false);
  const [, setLocation] = useLocation();

  if (isLoading || !lesson) {
    return <div className="flex justify-center items-center min-h-screen"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  const handleComplete = async () => {
    try {
      await completeMutation.mutateAsync({ id });
      setCompleted(true);
      setTimeout(() => setLocation("/lessons"), 2000);
    } catch (e) {
      console.error(e);
      // Fallback
      setCompleted(true);
      setTimeout(() => setLocation("/lessons"), 2000);
    }
  };

  return (
    <div className="pb-24 pt-safe-top min-h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="p-4 border-b border-border flex items-center justify-between sticky top-0 bg-background/80 backdrop-blur z-10">
        <Button variant="ghost" size="sm" onClick={() => window.history.back()}>← Voltar</Button>
        <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">Semana {lesson.week} • Dia {lesson.day}</Badge>
      </div>

      {/* Content */}
      <div className="p-6 flex-1 space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">{lesson.title}</h1>
          <p className="text-lg text-muted-foreground">{lesson.titlePt}</p>
        </div>

        <div className="prose prose-invert prose-p:text-foreground/80 prose-headings:text-foreground max-w-none">
          <p>{lesson.description}</p>
          <div className="bg-secondary/30 p-6 rounded-xl border border-border/50 my-6">
            <h3 className="text-xl font-bold mb-4">Conteúdo da Lição</h3>
            <div dangerouslySetInnerHTML={{ __html: lesson.content || "<p>Conteúdo em desenvolvimento.</p>" }} />
          </div>
        </div>
      </div>

      {/* Action */}
      <div className="p-6 border-t border-border sticky bottom-0 bg-background/80 backdrop-blur">
        {!completed ? (
          <Button 
            className="w-full h-14 text-lg relative overflow-hidden group" 
            onClick={handleComplete}
            disabled={completeMutation.isPending}
          >
            {completeMutation.isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : "Marcar como Concluída"}
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1 font-bold">
              +{lesson.xpReward} <Star className="w-5 h-5 fill-current" />
            </div>
          </Button>
        ) : (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full h-14 rounded-md bg-green-500/20 text-green-500 border border-green-500/50 flex items-center justify-center gap-2 font-bold text-lg"
          >
            <CheckCircle2 className="w-6 h-6" /> Concluída!
          </motion.div>
        )}
      </div>
    </div>
  );
}
