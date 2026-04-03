import { useUser } from "@/contexts/UserContext";
import { useGetDashboardSummary, useGetDailyChallenge, useGetPhraseOfDay } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { SpeakerButton } from "@/components/SpeakerButton";
import { Flame, Star, Lock, Crown, Globe, Baby, BookOpen, PlayCircle } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { profile, hasGospelModule, hasKidsZone } = useUser();
  const { data: summary } = useGetDashboardSummary();
  const { data: dailyChallenge } = useGetDailyChallenge();
  const { data: phraseOfDay } = useGetPhraseOfDay();

  // Fallback data if API not ready
  const xp = summary?.xp || profile?.xp || 0;
  const streak = summary?.streak || profile?.streak || 0;
  const currentWeek = summary?.currentWeek || profile?.currentWeek || 1;
  const currentDay = summary?.currentDay || profile?.currentDay || 1;

  const phrase = phraseOfDay || { phraseEn: "The secret of getting ahead is getting started.", phrasePt: "O segredo de progredir é começar.", culturalNote: "Mark Twain quote commonly used in business.", accentBadge: "🇺🇸" };

  return (
    <div className="pb-24 pt-6 px-4 space-y-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Olá, {profile?.name || "Aluno"} 👋</h1>
          <p className="text-muted-foreground text-sm">Pronto para destravar seu inglês?</p>
        </div>
        <div className="flex items-center gap-2 bg-secondary/50 px-3 py-1.5 rounded-full border border-border">
          <Flame className="w-4 h-4 text-orange-500" />
          <span className="font-bold">{streak}</span>
        </div>
      </div>

      {/* Progress Card */}
      <Card className="border-primary/20 bg-gradient-to-br from-card to-secondary/30 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Crown className="w-24 h-24" />
        </div>
        <CardContent className="p-6 relative z-10">
          <div className="flex justify-between items-end mb-4">
            <div>
              <p className="text-sm text-primary font-bold tracking-wider uppercase mb-1">DESTRAVA 8 SEMANAS</p>
              <h2 className="text-3xl font-bold">Semana {currentWeek}</h2>
              <p className="text-muted-foreground">Dia {currentDay} de 5</p>
            </div>
            <div className="text-right">
              <div className="flex items-center justify-end gap-1 text-primary">
                <Star className="w-4 h-4 fill-primary" />
                <span className="font-bold">{xp} XP</span>
              </div>
            </div>
          </div>
          <Progress value={(currentDay / 5) * 100} className="h-2 bg-secondary" indicatorClassName="bg-primary" />
        </CardContent>
      </Card>

      {/* Daily Challenge */}
      <Link href="/simulation" className="block">
        <Card className="hover:border-primary/50 transition-colors border-dashed border-2 border-primary/30">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center text-primary">
                <PlayCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg">{dailyChallenge?.title || "Desafio Diário"}</h3>
                <p className="text-sm text-muted-foreground">{dailyChallenge?.description || "Complete 1 simulação de conversa"}</p>
              </div>
            </div>
            <div className="text-primary font-bold">+{dailyChallenge?.xpReward || 50} XP</div>
          </CardContent>
        </Card>
      </Link>

      {/* Phrase of the Day */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-bold text-muted-foreground flex items-center gap-2">
            <BookOpen className="w-4 h-4" /> Frase do Dia {phrase.accentBadge}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xl font-bold mb-1">{phrase.phraseEn}</p>
              <p className="text-sm text-muted-foreground italic mb-2">{phrase.phrasePt}</p>
              <p className="text-xs text-muted-foreground/70 bg-secondary/50 p-2 rounded-md inline-block">{phrase.culturalNote}</p>
            </div>
            <SpeakerButton text={phrase.phraseEn} size="md" />
          </div>
        </CardContent>
      </Card>

      {/* Modules */}
      <div className="space-y-4">
        {hasGospelModule && (
          <Link href="/gospel" className="block">
            <Card className="bg-gradient-to-r from-green-950 to-emerald-900 border-green-800 text-white overflow-hidden relative">
              <div className="absolute right-0 top-0 opacity-20 transform translate-x-4 -translate-y-4">
                <Globe className="w-32 h-32" />
              </div>
              <CardContent className="p-5 relative z-10 flex items-center gap-4">
                <div className="bg-white/20 p-3 rounded-full backdrop-blur-sm">
                  <Globe className="w-6 h-6 text-green-100" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Gospel Nations</h3>
                  <p className="text-green-100/80 text-sm">Pregue em qualquer nação</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        )}

        {hasKidsZone && (
          <Link href="/kids" className="block">
            <Card className="bg-gradient-to-r from-blue-500 to-cyan-400 border-none text-white overflow-hidden relative shadow-lg">
              <div className="absolute right-0 top-0 opacity-20 transform translate-x-4 translate-y-4">
                <Baby className="w-32 h-32" />
              </div>
              <CardContent className="p-5 relative z-10 flex items-center gap-4">
                <div className="bg-white/20 p-3 rounded-full backdrop-blur-sm shadow-sm">
                  <Baby className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-white" style={{ fontFamily: 'Nunito, Comic Sans MS, cursive' }}>Kids Zone</h3>
                  <p className="text-blue-50 text-sm font-medium">Aprender brincando!</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        )}
      </div>

      {/* Week Grid (Destrava Path) */}
      <div className="pt-4">
        <h3 className="font-bold text-lg mb-4">Sua Jornada</h3>
        <div className="grid gap-3">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((week) => (
            <div key={week} className={`p-4 rounded-xl border ${week === currentWeek ? 'bg-secondary/50 border-primary shadow-sm' : week < currentWeek ? 'bg-card border-border' : 'bg-card/50 border-border/50 opacity-60'}`}>
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-bold">Semana {week}</h4>
                {week > currentWeek && <Lock className="w-4 h-4 text-muted-foreground" />}
              </div>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((day) => {
                  const isPast = week < currentWeek || (week === currentWeek && day < currentDay);
                  const isCurrent = week === currentWeek && day === currentDay;
                  
                  return (
                    <div 
                      key={day} 
                      className={`flex-1 h-10 rounded-md flex items-center justify-center text-xs font-bold ${
                        isPast ? 'bg-primary text-primary-foreground' : 
                        isCurrent ? 'bg-primary/20 text-primary border-2 border-primary border-dashed' : 
                        'bg-secondary text-muted-foreground'
                      }`}
                    >
                      {day}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
