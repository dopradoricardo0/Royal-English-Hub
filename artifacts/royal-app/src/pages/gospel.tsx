import { useGetGospelVocabulary, useGetGospelPhrases, useGetDevotionals } from "@workspace/api-client-react";
import { useUser } from "@/contexts/UserContext";
import { SpeakerButton } from "@/components/SpeakerButton";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Globe, Book, Cross, Users, HeartHandshake, Loader2, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function Gospel() {
  const { hasGospelModule } = useUser();
  const { data: vocab, isLoading: loadingVocab } = useGetGospelVocabulary();
  const { data: phrases, isLoading: loadingPhrases } = useGetGospelPhrases();
  const { data: devotionals, isLoading: loadingDevotionals } = useGetDevotionals();

  if (!hasGospelModule) {
    return <div className="p-8 text-center mt-20">Módulo Gospel não ativado.</div>;
  }

  if (loadingVocab || loadingPhrases || loadingDevotionals) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  const todayDevotional = devotionals?.[0]; // Mocking today's devotional

  return (
    <div className="pb-24 pt-6 px-4 space-y-8 bg-[#04120f] min-h-screen -mx-4 px-4">
      {/* Hero */}
      <div className="text-center space-y-3 pt-4">
        <div className="w-16 h-16 mx-auto bg-green-900/30 rounded-full flex items-center justify-center text-green-500 border border-green-800">
          <Globe className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-bold text-white">Gospel Nations</h1>
        <p className="text-green-200/70 text-sm">Prepare-se para o seu chamado internacional.</p>
      </div>

      {/* Devotional */}
      {todayDevotional && (
        <Card className="bg-green-950 border-green-800 text-green-50">
          <CardContent className="p-6">
            <h2 className="text-sm font-bold text-green-400 mb-4 uppercase tracking-wider">Devocional Diário</h2>
            <p className="text-xl font-serif mb-2 leading-relaxed">"{todayDevotional.verseEn}"</p>
            <p className="text-sm text-green-300 italic mb-4">"{todayDevotional.versePt}"</p>
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-green-900">
              <span className="text-sm font-bold text-green-400">{todayDevotional.verseReference}</span>
              <SpeakerButton text={todayDevotional.verseEn} size="sm" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Context Trails */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4">Trilhas de Missão</h2>
        <div className="grid grid-cols-2 gap-3">
          <Card className="bg-card border-border hover:border-primary cursor-pointer">
            <CardContent className="p-4 flex flex-col items-center text-center gap-2">
              <Book className="w-6 h-6 text-blue-400" />
              <span className="font-medium text-sm">Estudo Bíblico</span>
            </CardContent>
          </Card>
          <Card className="bg-card border-border hover:border-primary cursor-pointer">
            <CardContent className="p-4 flex flex-col items-center text-center gap-2">
              <Users className="w-6 h-6 text-yellow-400" />
              <span className="font-medium text-sm">Evangelismo</span>
            </CardContent>
          </Card>
          <Card className="bg-card border-border hover:border-primary cursor-pointer">
            <CardContent className="p-4 flex flex-col items-center text-center gap-2">
              <HeartHandshake className="w-6 h-6 text-pink-400" />
              <span className="font-medium text-sm">Aconselhamento</span>
            </CardContent>
          </Card>
          <Link href="/simulation" className="block">
            <Card className="bg-primary/20 border-primary cursor-pointer h-full">
              <CardContent className="p-4 flex flex-col items-center text-center gap-2">
                <Globe className="w-6 h-6 text-primary" />
                <span className="font-medium text-sm text-primary">Simulação: Pregação</span>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>

      {/* Vocab */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4">Vocabulário Essencial</h2>
        <div className="flex flex-wrap gap-2">
          {vocab?.slice(0, 10).map((item) => (
            <div key={item.id} className="bg-green-900/20 border border-green-800 px-3 py-1.5 rounded-full flex items-center gap-2">
              <span className="text-sm font-medium text-green-100">{item.wordEn}</span>
              <button className="text-green-500">
                <Globe className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Ready Phrases */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4">Frases Prontas</h2>
        <div className="space-y-3">
          {phrases?.slice(0, 5).map((phrase) => (
            <div key={phrase.id} className="bg-card p-4 rounded-xl border border-border flex gap-4 justify-between items-start">
              <div>
                <p className="font-medium text-white mb-1">{phrase.phraseEn}</p>
                <p className="text-sm text-muted-foreground">{phrase.phrasePt}</p>
              </div>
              <SpeakerButton text={phrase.phraseEn} size="sm" className="shrink-0" />
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
