import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { UserProvider, useUser } from "@/contexts/UserContext";
import { BottomNav } from "@/components/BottomNav";
import { ElevenLabsBanner } from "@/components/ElevenLabsBanner";

// Pages
import NotFound from "@/pages/not-found";
import Onboarding from "@/pages/onboarding";
import Home from "@/pages/home";
import Lessons from "@/pages/lessons";
import LessonDetail from "@/pages/lesson-detail";
import Games from "@/pages/games";
import GameScreen from "@/pages/game-screen";
import Flashcards from "@/pages/flashcards";
import Simulation from "@/pages/simulation";
import Progress from "@/pages/progress";
import Gospel from "@/pages/gospel";
import Kids from "@/pages/kids";
import Login from "@/pages/auth/login";
import Signup from "@/pages/auth/signup";

const queryClient = new QueryClient();

function ProtectedRoute({ component: Component, ...rest }: any) {
  const { onboardingComplete } = useUser();
  const [location, setLocation] = useLocation();

  if (!onboardingComplete && location !== "/onboarding") {
    setLocation("/onboarding");
    return null;
  }

  return <Component {...rest} />;
}

function AppContent() {
  return (
    <div className="max-w-md mx-auto min-h-[100dvh] bg-background text-foreground relative overflow-x-hidden shadow-2xl border-x border-border/20">
      <ElevenLabsBanner />
      <Switch>
        {/* Auth Routes */}
        <Route path="/login" component={Login} />
        <Route path="/signup" component={Signup} />

        {/* Onboarding */}
        <Route path="/onboarding" component={Onboarding} />
        
        {/* Protected Routes */}
        <Route path="/home" component={() => <ProtectedRoute component={Home} />} />
        <Route path="/lessons" component={() => <ProtectedRoute component={Lessons} />} />
        <Route path="/lessons/:id" component={({ params }) => <ProtectedRoute component={LessonDetail} params={params} />} />
        
        <Route path="/games" component={() => <ProtectedRoute component={Games} />} />
        <Route path="/games/:id" component={({ params }) => <ProtectedRoute component={GameScreen} params={params} />} />
        
        <Route path="/simulation" component={() => <ProtectedRoute component={Simulation} />} />
        <Route path="/flashcards" component={() => <ProtectedRoute component={Flashcards} />} />
        <Route path="/progress" component={() => <ProtectedRoute component={Progress} />} />
        <Route path="/gospel" component={() => <ProtectedRoute component={Gospel} />} />
        
        <Route path="/kids" component={() => <ProtectedRoute component={Kids} />} />
        <Route path="/kids/:section" component={() => <ProtectedRoute component={Kids} />} />
        
        <Route path="/" component={() => <ProtectedRoute component={Home} />} />
        <Route component={NotFound} />
      </Switch>
      <BottomNav />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <UserProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <AppContent />
          </WouterRouter>
        </UserProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
