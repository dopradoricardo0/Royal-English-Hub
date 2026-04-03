import { useUser } from "@/contexts/UserContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { Map, BookHeart, PartyPopper, Play, Lock, Star } from "lucide-react";
import { SpeakerButton } from "@/components/SpeakerButton";

export default function Kids() {
  const { hasKidsZone } = useUser();
  const [location, setLocation] = useLocation();

  if (!hasKidsZone) {
    return <div className="p-8 text-center mt-20">Kids Zone não ativada.</div>;
  }

  // Handle nested routing manually or just show a hub
  const path = location.split("/").pop();
  const isAdventure = path === "adventure";
  const isMissionaries = path === "missionaries";
  const isFun = path === "fun";
  const isHub = !isAdventure && !isMissionaries && !isFun;

  // Custom Bottom Nav for Kids
  const KidsNav = () => (
    <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t-2 border-blue-100 pb-safe z-50" style={{ colorScheme: 'light' }}>
      <div className="flex items-center justify-around p-2 gap-2">
        <Link href="/kids/adventure" className="flex-shrink-0">
          <div className={`flex flex-col items-center justify-center w-20 h-14 rounded-2xl transition-all ${isAdventure ? "bg-blue-100 text-blue-600 font-bold" : "text-gray-400 font-medium"}`}>
            <Map className="w-6 h-6 mb-1" />
            <span className="text-[10px]" style={{ fontFamily: 'Nunito, Comic Sans MS, cursive' }}>Adventure</span>
          </div>
        </Link>
        <Link href="/kids/missionaries" className="flex-shrink-0">
          <div className={`flex flex-col items-center justify-center w-20 h-14 rounded-2xl transition-all ${isMissionaries ? "bg-yellow-100 text-yellow-600 font-bold" : "text-gray-400 font-medium"}`}>
            <BookHeart className="w-6 h-6 mb-1" />
            <span className="text-[10px]" style={{ fontFamily: 'Nunito, Comic Sans MS, cursive' }}>Missões</span>
          </div>
        </Link>
        <Link href="/kids/fun" className="flex-shrink-0">
          <div className={`flex flex-col items-center justify-center w-20 h-14 rounded-2xl transition-all ${isFun ? "bg-pink-100 text-pink-600 font-bold" : "text-gray-400 font-medium"}`}>
            <PartyPopper className="w-6 h-6 mb-1" />
            <span className="text-[10px]" style={{ fontFamily: 'Nunito, Comic Sans MS, cursive' }}>Diversão</span>
          </div>
        </Link>
      </div>
    </div>
  );

  return (
    // OVERRIDE DARK THEME
    <div className="fixed inset-0 z-50 bg-[#FFFBF0] text-[#333] overflow-y-auto" style={{ colorScheme: 'light' }}>
      
      {/* Header */}
      <div className="bg-white p-4 pt-safe-top flex items-center justify-between border-b-2 border-blue-100 sticky top-0 z-10 shadow-sm">
        <Button variant="ghost" className="text-blue-500 font-bold" onClick={() => setLocation("/home")}>
          ← Sair
        </Button>
        <div className="flex items-center gap-2 bg-yellow-100 px-3 py-1 rounded-full border-2 border-yellow-400">
          <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
          <span className="font-bold text-yellow-700" style={{ fontFamily: 'Nunito, Comic Sans MS, cursive' }}>120 XP</span>
        </div>
      </div>

      <div className="p-6 pb-32 max-w-md mx-auto" style={{ fontFamily: 'Nunito, Comic Sans MS, cursive' }}>
        
        {isHub && (
          <div className="text-center mt-10">
            <h1 className="text-4xl font-extrabold text-blue-600 mb-2" style={{ textShadow: '2px 2px 0px #BFDBFE' }}>Bem-vindo à</h1>
            <h2 className="text-5xl font-black text-pink-500 mb-10" style={{ textShadow: '3px 3px 0px #FBCFE8', transform: 'rotate(-2deg)' }}>Kids Zone!</h2>
            
            <p className="text-lg text-gray-600 mb-8 font-medium">Escolha uma aventura abaixo para começar a brincar e aprender!</p>

            <img src="https://api.dicebear.com/7.x/fun-emoji/svg?seed=KidsZone" alt="Mascot" className="w-48 h-48 mx-auto mb-8 drop-shadow-xl animate-bounce" style={{ animationDuration: '3s' }} />
          </div>
        )}

        {isAdventure && (
          <div className="space-y-6">
            <h2 className="text-3xl font-black text-blue-600 mb-6 text-center" style={{ textShadow: '2px 2px 0px #BFDBFE' }}>Mapa do Mundo</h2>
            
            <div className="space-y-4">
              <Card className="bg-gradient-to-r from-red-100 to-blue-100 border-4 border-blue-300 rounded-3xl overflow-hidden shadow-lg transform transition hover:scale-105 active:scale-95 cursor-pointer">
                <CardContent className="p-0">
                  <div className="flex">
                    <div className="w-24 h-24 bg-blue-500 flex items-center justify-center text-4xl">🇺🇸</div>
                    <div className="p-4 flex-1 flex flex-col justify-center">
                      <h3 className="text-xl font-bold text-blue-900 mb-1">Estados Unidos</h3>
                      <div className="flex gap-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <Star className="w-4 h-4 text-gray-300" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gray-100 border-4 border-gray-300 rounded-3xl overflow-hidden shadow-md opacity-80 cursor-not-allowed">
                <CardContent className="p-0 relative">
                  <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px] flex items-center justify-center z-10">
                    <div className="bg-gray-800 text-white p-3 rounded-full shadow-lg">
                      <Lock className="w-6 h-6" />
                    </div>
                  </div>
                  <div className="flex">
                    <div className="w-24 h-24 bg-gray-400 flex items-center justify-center text-4xl">🇬🇧</div>
                    <div className="p-4 flex-1 flex flex-col justify-center">
                      <h3 className="text-xl font-bold text-gray-600 mb-1">Reino Unido</h3>
                      <p className="text-sm text-gray-500">Bloqueado</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {isMissionaries && (
          <div className="space-y-6">
            <h2 className="text-3xl font-black text-yellow-600 mb-6 text-center" style={{ textShadow: '2px 2px 0px #FEF08A' }}>Mini Missionários</h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="aspect-square bg-orange-100 border-4 border-orange-300 rounded-3xl p-4 flex flex-col items-center justify-center text-center shadow-lg transform transition hover:scale-105 active:scale-95 cursor-pointer">
                <span className="text-4xl mb-2">⛵</span>
                <span className="font-bold text-orange-900">A Arca de Noé</span>
              </div>
              <div className="aspect-square bg-blue-100 border-4 border-blue-300 rounded-3xl p-4 flex flex-col items-center justify-center text-center shadow-lg transform transition hover:scale-105 active:scale-95 cursor-pointer">
                <span className="text-4xl mb-2">🐟</span>
                <span className="font-bold text-blue-900">Jonas e o Peixe</span>
              </div>
            </div>

            <Card className="bg-yellow-50 border-4 border-yellow-400 rounded-3xl mt-6 shadow-lg">
              <CardContent className="p-6 text-center">
                <h3 className="text-xl font-bold text-yellow-800 mb-4">Versículo do Dia</h3>
                <p className="text-lg font-bold text-gray-800 mb-2">"God is love."</p>
                <p className="text-sm text-gray-600 mb-4">Deus é amor. (1 João 4:8)</p>
                <div className="flex justify-center">
                  <button className="bg-yellow-400 hover:bg-yellow-500 text-white font-bold py-3 px-6 rounded-full shadow-md active:translate-y-1 transition-all flex items-center gap-2">
                    <Play className="w-5 h-5 fill-white" /> Ouvir
                  </button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {isFun && (
          <div className="space-y-6">
            <h2 className="text-3xl font-black text-pink-500 mb-6 text-center" style={{ textShadow: '2px 2px 0px #FBCFE8' }}>Hora da Diversão!</h2>
            
            <div className="grid gap-4">
              <div className="bg-gradient-to-r from-pink-400 to-purple-400 rounded-3xl p-6 shadow-lg text-white relative overflow-hidden transform transition hover:scale-105 active:scale-95 cursor-pointer border-4 border-pink-300">
                <span className="absolute right-[-20px] top-[-20px] text-8xl opacity-20">🎵</span>
                <h3 className="text-2xl font-black mb-2">Cante com a gente</h3>
                <p className="font-medium opacity-90">5 músicas novas liberadas!</p>
              </div>
              
              <div className="bg-gradient-to-r from-green-400 to-emerald-400 rounded-3xl p-6 shadow-lg text-white relative overflow-hidden transform transition hover:scale-105 active:scale-95 cursor-pointer border-4 border-green-300">
                <span className="absolute right-[-20px] bottom-[-20px] text-8xl opacity-20">🐶</span>
                <h3 className="text-2xl font-black mb-2">Seu Pet Virtual</h3>
                <p className="font-medium opacity-90">Ele está com fome. Fale inglês para alimentá-lo!</p>
              </div>
            </div>
          </div>
        )}

      </div>
      
      <KidsNav />
    </div>
  );
}
