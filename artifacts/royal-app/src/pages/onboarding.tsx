import { useState } from "react";
import { useLocation } from "wouter";
import { useUser } from "@/contexts/UserContext";
import { useCompleteOnboarding } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useVoice } from "@/hooks/useVoice";
import { Volume2, Loader2, Crown, Globe, Baby, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

const ACCENTS = [
  { id: "american", name: "Americano", flag: "🇺🇸", phrase: "Hello! Welcome to Royal App." },
  { id: "british", name: "Britânico", flag: "🇬🇧", phrase: "Hello! Welcome to Royal App." },
  { id: "australian", name: "Australiano", flag: "🇦🇺", phrase: "G'day! Welcome to Royal App." },
  { id: "irish", name: "Irlandês", flag: "🇮🇪", phrase: "Hello there! Welcome to Royal App." },
  { id: "canadian", name: "Canadense", flag: "🇨🇦", phrase: "Hi! Welcome to Royal App." },
];

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const [, setLocation] = useLocation();
  const { setProfile, setOnboardingComplete } = useUser();
  const completeMutation = useCompleteOnboarding();
  const { playAudio, isPlaying } = useVoice();

  const [formData, setFormData] = useState({
    name: "User", // Hardcoded for demo, normally from auth
    chosenAccent: "american",
    path: "destrava",
    hasGospelModule: false,
    hasKidsZone: false,
  });

  const handleNext = () => setStep((s) => Math.min(s + 1, 4));

  const handleComplete = async () => {
    try {
      const profile = await completeMutation.mutateAsync({ data: formData });
      setProfile(profile);
      setOnboardingComplete(true);
      setLocation("/home");
    } catch (err) {
      console.error(err);
      // Fallback for demo if API is down
      setProfile({
        id: 1,
        ...formData,
        email: "user@example.com",
        onboardingComplete: true,
        xp: 0,
        streak: 0,
        currentWeek: 1,
        currentDay: 1,
        createdAt: new Date().toISOString()
      });
      setOnboardingComplete(true);
      setLocation("/home");
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
      {step === 1 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center max-w-sm w-full gap-8">
          <Crown className="w-24 h-24 text-primary" />
          <div>
            <h1 className="text-4xl font-bold mb-4">Royal App</h1>
            <p className="text-lg text-muted-foreground">Destrava seu inglês em 8 semanas.</p>
          </div>
          <Button size="lg" className="w-full h-14 text-lg" onClick={handleNext}>
            Começar agora <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </motion.div>
      )}

      {step === 2 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="w-full max-w-md">
          <h2 className="text-2xl font-bold mb-6">Escolha seu Sotaque</h2>
          <div className="grid gap-4 mb-8">
            {ACCENTS.map((accent) => (
              <Card 
                key={accent.id}
                className={`cursor-pointer transition-all ${formData.chosenAccent === accent.id ? 'border-primary ring-1 ring-primary' : 'hover:border-primary/50'}`}
                onClick={() => setFormData({ ...formData, chosenAccent: accent.id })}
              >
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-4">
                    <span className="text-3xl">{accent.flag}</span>
                    <span className="text-lg font-medium">{accent.name}</span>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="rounded-full"
                    onClick={(e) => {
                      e.stopPropagation();
                      playAudio(accent.phrase, accent.id);
                    }}
                  >
                    {isPlaying && formData.chosenAccent === accent.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <Volume2 className="w-5 h-5 text-primary" />}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
          <Button size="lg" className="w-full" onClick={handleNext}>Continuar</Button>
        </motion.div>
      )}

      {step === 3 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="w-full max-w-md">
          <h2 className="text-2xl font-bold mb-6">Qual é o seu objetivo?</h2>
          <div className="grid gap-4 mb-8">
            <Card 
              className={`cursor-pointer p-6 transition-all ${formData.path === 'destrava' ? 'border-primary ring-1 ring-primary bg-primary/5' : ''}`}
              onClick={() => setFormData({ ...formData, path: 'destrava' })}
            >
              <h3 className="text-xl font-bold mb-2">Destrava 8 Semanas</h3>
              <p className="text-muted-foreground">O método acelerado para quem precisa aprender rápido.</p>
            </Card>
            <Card 
              className={`cursor-pointer p-6 transition-all ${formData.path === 'pro' ? 'border-primary ring-1 ring-primary bg-primary/5' : ''}`}
              onClick={() => setFormData({ ...formData, path: 'pro' })}
            >
              <h3 className="text-xl font-bold mb-2">Royal Pro</h3>
              <p className="text-muted-foreground">Estudo contínuo e aprofundado no seu próprio ritmo.</p>
            </Card>
          </div>
          <Button size="lg" className="w-full" onClick={handleNext}>Continuar</Button>
        </motion.div>
      )}

      {step === 4 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="w-full max-w-md text-left">
          <h2 className="text-2xl font-bold mb-8 text-center">Personalize sua experiência</h2>
          
          <div className="space-y-6 mb-12">
            <div className="flex items-center justify-between p-4 bg-card rounded-xl border border-border">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-950 rounded-full flex items-center justify-center text-green-500">
                  <Globe className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold">Gospel Nations</h4>
                  <p className="text-sm text-muted-foreground">Chamado além das fronteiras?</p>
                </div>
              </div>
              <input 
                type="checkbox" 
                className="w-6 h-6 accent-primary" 
                checked={formData.hasGospelModule}
                onChange={(e) => setFormData({ ...formData, hasGospelModule: e.target.checked })}
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-card rounded-xl border border-border">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-950 rounded-full flex items-center justify-center text-blue-400">
                  <Baby className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold">Kids Zone</h4>
                  <p className="text-sm text-muted-foreground">App também para seus filhos?</p>
                </div>
              </div>
              <input 
                type="checkbox" 
                className="w-6 h-6 accent-primary" 
                checked={formData.hasKidsZone}
                onChange={(e) => setFormData({ ...formData, hasKidsZone: e.target.checked })}
              />
            </div>
          </div>

          <Button 
            size="lg" 
            className="w-full h-14 text-lg" 
            onClick={handleComplete}
            disabled={completeMutation.isPending}
          >
            {completeMutation.isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : "Entrar no Royal App"}
          </Button>
        </motion.div>
      )}
    </div>
  );
}
