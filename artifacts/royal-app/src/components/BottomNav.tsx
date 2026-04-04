import { Link, useLocation } from "wouter";
import { Home, BookOpen, Gamepad2, Mic, Layers, BarChart2, Globe, Baby } from "lucide-react";
import { useUser } from "@/contexts/UserContext";

export function BottomNav() {
  const [location] = useLocation();
  const { hasGospelModule, hasKidsZone } = useUser();

  const hiddenRoutes = ["/onboarding", "/login", "/signup", "/kids/adventure", "/kids/missionaries", "/kids/fun"];
  if (hiddenRoutes.includes(location)) {
    return null;
  }

  // Also hide on active study/game sessions if they have dynamic routes, but we'll handle that via simple regex or exact match
  if (location.startsWith("/simulation/") || location.startsWith("/games/") || location === "/flashcards/study") {
    return null;
  }

  const navItems = [
    { icon: Home, label: "Home", href: "/home" },
    { icon: BookOpen, label: "Lições", href: "/lessons" },
    { icon: Gamepad2, label: "Games", href: "/games" },
    { icon: Mic, label: "Simulação", href: "/simulation" },
    { icon: Layers, label: "Flashcards", href: "/flashcards" },
    { icon: BarChart2, label: "Progresso", href: "/progress" },
  ];

  if (hasGospelModule) {
    navItems.push({ icon: Globe, label: "Gospel", href: "/gospel" });
  }
  
  if (hasKidsZone) {
    navItems.push({ icon: Baby, label: "Kids", href: "/kids" });
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto pb-safe z-50"
      style={{ background: '#0A0F1E', borderTop: '1px solid #1E2A3A' }}>
      <div className="flex items-center justify-around p-2 overflow-x-auto gap-1">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href} className="flex-shrink-0">
              <div 
                className={`flex flex-col items-center justify-center w-14 h-12 rounded-xl transition-all ${
                  isActive ? "" : "hover:opacity-80"
                }`}
                style={{ color: isActive ? '#C9A84C' : '#8A95A5' }}
              >
                <item.icon className="w-5 h-5 mb-0.5" />
                <span className="text-[10px] font-medium">
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
