import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlayCircle, Target, Zap, Headphones, Globe, Mic2, Star } from "lucide-react";
import { Link } from "wouter";

const GAMES = [
  { id: "duel", icon: Mic2, name: "Pronunciation Duel", description: "Teste sua pronúncia contra a IA.", color: "text-blue-400", bg: "bg-blue-400/10", route: "/games/duel" },
  { id: "lightning", icon: Zap, name: "Word Lightning", description: "Tradução rápida sob pressão.", color: "text-yellow-400", bg: "bg-yellow-400/10", route: "/games/lightning" },
  { id: "builder", icon: Target, name: "Sentence Builder", description: "Ordene as palavras corretamente.", color: "text-green-400", bg: "bg-green-400/10", route: "/games/builder" },
  { id: "detective", icon: Headphones, name: "Accent Detective", description: "Descubra qual é o sotaque.", color: "text-purple-400", bg: "bg-purple-400/10", route: "/games/detective" },
  { id: "world", icon: Globe, name: "Around the World", description: "Viaje acertando frases locais.", color: "text-pink-400", bg: "bg-pink-400/10", route: "/games/world" },
  { id: "lipsync", icon: PlayCircle, name: "Lip Sync Challenge", description: "Dublagem de frases famosas.", color: "text-red-400", bg: "bg-red-400/10", route: "/games/lipsync" }
];

export default function Games() {
  return (
    <div className="pb-24 pt-6 px-4 space-y-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Arcade</h1>
          <p className="text-muted-foreground text-sm">Treine brincando e ganhe XP</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {GAMES.map((game) => (
          <Link key={game.id} href={game.route}>
            <Card className="hover:border-primary/50 transition-all h-full cursor-pointer border-border/50 hover:bg-card/80">
              <CardContent className="p-4 flex flex-col items-center text-center gap-3 h-full justify-between">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${game.bg} ${game.color} mb-2`}>
                  <game.icon className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="font-bold text-sm leading-tight mb-1">{game.name}</h3>
                  <p className="text-[11px] text-muted-foreground leading-tight">{game.description}</p>
                </div>
                <Button variant="secondary" size="sm" className="w-full mt-2 text-xs h-8">
                  Jogar
                </Button>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
