import { useGetLessons } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Loader2, Star, Lock, CheckCircle2, Mic, Zap, MessageSquare, BookOpen } from "lucide-react";
import { motion } from "framer-motion";
import { getLessonContent } from "@/lib/lesson-content";

const STEP_TYPE_ICONS: Record<string, string> = {
  'speak-now': '🎤',
  'scenario': '🎬',
  'multiple-choice': '❓',
  'fill-blank': '✏️',
  'sentence-builder': '🧩',
  'accent-compare': '🇺🇸🇬🇧',
  'tap-reveal': '👆',
  'coach-tip': '🏆',
  'intro': '🚀',
};

export default function Lessons() {
  const { data: lessons, isLoading } = useGetLessons();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const groupedLessons = lessons?.reduce((acc, lesson) => {
    if (!acc[lesson.week]) acc[lesson.week] = [];
    acc[lesson.week].push(lesson);
    return acc;
  }, {} as Record<number, typeof lessons>) || {};

  return (
    <div className="pb-24 pt-6 px-4 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Trilha de Estudos</h1>
        <p className="text-sm text-muted-foreground mt-1">Destrava em 8 Semanas — aulas interativas com foco em fala</p>
      </div>

      {/* Feature Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-none">
        {[
          { icon: <Mic className="w-3 h-3" />, label: 'Fala' },
          { icon: <MessageSquare className="w-3 h-3" />, label: 'Cenários' },
          { icon: <Zap className="w-3 h-3" />, label: 'Destrava Mode' },
          { icon: <BookOpen className="w-3 h-3" />, label: 'Sotaques' },
        ].map((pill, i) => (
          <span key={i} className="flex items-center gap-1.5 bg-primary/10 border border-primary/20 text-primary text-xs font-medium px-3 py-1.5 rounded-full shrink-0">
            {pill.icon} {pill.label}
          </span>
        ))}
      </div>

      {Object.entries(groupedLessons).map(([week, weekLessons]) => (
        <div key={week} className="space-y-3">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-bold text-muted-foreground">SEMANA {week}</h2>
            <div className="flex-1 h-px bg-border/50" />
            <span className="text-xs text-muted-foreground">{weekLessons.length} aulas</span>
          </div>

          <div className="grid gap-3">
            {weekLessons.map((lesson, idx) => {
              const isLocked = lesson.isLocked;
              const content = getLessonContent(lesson.id);
              const stepTypes = content?.steps.map(s => STEP_TYPE_ICONS[s.type] || '📌') ?? [];
              const hasSpeaking = content?.steps.some(s => s.type === 'speak-now' || s.type === 'scenario');
              const stepCount = content?.steps.length ?? 0;

              return (
                <motion.div
                  key={lesson.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <Link href={isLocked ? '#' : `/lessons/${lesson.id}`}>
                    <div className={`rounded-2xl border transition-all duration-200 overflow-hidden cursor-pointer
                      ${isLocked
                        ? 'border-border/30 bg-card/30 opacity-60'
                        : 'border-border/50 bg-card/50 hover:border-primary/50 hover:bg-primary/5 active:scale-[0.98]'
                      }`}
                    >
                      <div className="p-4 flex items-start gap-4">
                        {/* Day badge */}
                        <div className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center shrink-0 border ${
                          isLocked ? 'border-border/30 bg-border/10' : 'border-primary/30 bg-primary/10'
                        }`}>
                          <span className="text-xs text-muted-foreground">Dia</span>
                          <span className={`text-lg font-black leading-none ${isLocked ? 'text-muted-foreground' : 'text-primary'}`}>
                            {lesson.day}
                          </span>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            {hasSpeaking && !isLocked && (
                              <span className="text-xs bg-green-500/20 text-green-400 border border-green-500/30 px-2 py-0.5 rounded-full font-medium">
                                🎤 Fala
                              </span>
                            )}
                            {lesson.contentType === 'video' && (
                              <Badge variant="outline" className="text-xs">Vídeo</Badge>
                            )}
                          </div>
                          <h3 className="font-bold text-base leading-tight truncate">{lesson.title}</h3>
                          <p className="text-sm text-muted-foreground truncate">{lesson.titlePt}</p>

                          {/* Step preview */}
                          {!isLocked && stepCount > 0 && (
                            <div className="mt-2 flex items-center gap-1.5">
                              <span className="text-xs text-muted-foreground">{stepCount} etapas:</span>
                              <div className="flex gap-1">
                                {stepTypes.slice(1, 6).map((icon, i) => (
                                  <span key={i} className="text-xs">{icon}</span>
                                ))}
                                {stepTypes.length > 6 && <span className="text-xs text-muted-foreground">+{stepTypes.length - 6}</span>}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Right side */}
                        <div className="flex flex-col items-end gap-2 shrink-0">
                          {isLocked ? (
                            <Lock className="w-5 h-5 text-muted-foreground" />
                          ) : (
                            <div className="flex items-center gap-1 text-primary text-sm font-bold">
                              <Star className="w-4 h-4 fill-primary" />
                              {lesson.xpReward}
                            </div>
                          )}
                        </div>
                      </div>

                      {!isLocked && content && (
                        <div className="px-4 pb-3">
                          <div className="h-1 bg-border/30 rounded-full overflow-hidden">
                            <div className="h-full bg-primary/40 rounded-full w-0" />
                          </div>
                        </div>
                      )}
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
