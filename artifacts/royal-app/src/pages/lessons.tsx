import { useGetLessons } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Loader2, Star, CheckCircle2, Lock } from "lucide-react";
import { useUser } from "@/contexts/UserContext";

export default function Lessons() {
  const { data: lessons, isLoading } = useGetLessons();
  const { profile } = useUser();

  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  // Group lessons by week
  const groupedLessons = lessons?.reduce((acc, lesson) => {
    if (!acc[lesson.week]) acc[lesson.week] = [];
    acc[lesson.week].push(lesson);
    return acc;
  }, {} as Record<number, typeof lessons>) || {};

  return (
    <div className="pb-24 pt-6 px-4 space-y-6">
      <h1 className="text-2xl font-bold mb-6">Trilha de Estudos</h1>
      
      {Object.entries(groupedLessons).map(([week, weekLessons]) => (
        <div key={week} className="space-y-3">
          <h2 className="text-lg font-bold text-muted-foreground border-b border-border pb-2">Semana {week}</h2>
          <div className="grid gap-3">
            {weekLessons.map((lesson) => {
              const isLocked = lesson.isLocked; // Assuming API returns this based on progress
              
              return (
                <Link key={lesson.id} href={isLocked ? "#" : `/lessons/${lesson.id}`} className={isLocked ? "cursor-not-allowed opacity-60" : "block"}>
                  <Card className={`hover:border-primary/50 transition-colors ${isLocked ? 'bg-card/50' : 'bg-card'}`}>
                    <CardContent className="p-4 flex items-start gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20">Dia {lesson.day}</Badge>
                          {lesson.contentType === 'video' && <Badge variant="outline">Vídeo</Badge>}
                        </div>
                        <h3 className="font-bold text-lg leading-tight">{lesson.title}</h3>
                        <p className="text-sm text-muted-foreground">{lesson.titlePt}</p>
                      </div>
                      
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        {isLocked ? (
                          <Lock className="w-5 h-5 text-muted-foreground" />
                        ) : (
                          <div className="flex items-center gap-1 text-primary text-sm font-bold">
                            <Star className="w-4 h-4 fill-primary" />
                            {lesson.xpReward}
                          </div>
                        )}
                        {/* If completed, show checkmark - assuming we check against profile progress */}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
