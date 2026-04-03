import { useGetUserProgress, useGetWeeklyReport, useGetSimulationScores } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Flame, Star, BookOpen, Layers, Award } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function Progress() {
  const { data: progress, isLoading: loadingProgress } = useGetUserProgress();
  const { data: report, isLoading: loadingReport } = useGetWeeklyReport();
  const { data: simulationScores, isLoading: loadingScores } = useGetSimulationScores();

  if (loadingProgress || loadingReport || loadingScores) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  // Mock chart data if no scores
  const chartData = simulationScores && simulationScores.length > 0 
    ? simulationScores.slice(0, 10).map((s, i) => ({ name: `Sim ${i+1}`, score: s.pronunciationScore }))
    : [
        { name: 'S1', score: 65 }, { name: 'S2', score: 70 }, { name: 'S3', score: 68 },
        { name: 'S4', score: 75 }, { name: 'S5', score: 82 }, { name: 'S6', score: 80 }
      ];

  return (
    <div className="pb-24 pt-6 px-4 space-y-6">
      <h1 className="text-2xl font-bold mb-6">Seu Progresso</h1>

      {/* Overview Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-secondary/30">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
              <Star className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total XP</p>
              <p className="text-xl font-bold">{progress?.xp || 0}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-secondary/30">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center">
              <Flame className="w-5 h-5 text-orange-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Ofensiva</p>
              <p className="text-xl font-bold">{progress?.streak || 0} dias</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-secondary/30">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Lições</p>
              <p className="text-xl font-bold">{progress?.lessonsCompleted || 0}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-secondary/30">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
              <Layers className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Flashcards</p>
              <p className="text-xl font-bold">{progress?.flashcardsReviewed || 0}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Report */}
      <Card className="border-primary/20 bg-gradient-to-br from-card to-primary/5">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <Award className="w-5 h-5 text-primary" /> Relatório da Semana {report?.weekNumber || progress?.currentWeek || 1}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between items-center mb-4">
            <div>
              <p className="text-sm text-muted-foreground">XP Ganho</p>
              <p className="text-xl font-bold text-primary">+{report?.xpEarned || 0}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Lições Completas</p>
              <p className="text-xl font-bold">{report?.lessonsCompleted || 0}</p>
            </div>
          </div>
          <div className="bg-secondary p-3 rounded-lg text-sm italic border-l-2 border-primary">
            "{report?.aiTip || "Mantenha a consistência! Estudar 15 minutos por dia é melhor do que 2 horas no fim de semana."}"
          </div>
        </CardContent>
      </Card>

      {/* Pronunciation Journal */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Evolução da Pronúncia</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}%`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1a1f36', borderColor: '#2d3748', color: '#fff' }}
                  itemStyle={{ color: '#C9A84C' }}
                />
                <Line type="monotone" dataKey="score" stroke="#C9A84C" strokeWidth={3} dot={{ fill: '#C9A84C', strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
