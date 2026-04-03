import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { UserProfile } from "@workspace/api-client-react/src/generated/api.schemas";

interface UserContextType {
  profile: UserProfile | null;
  setProfile: (profile: UserProfile | null) => void;
  onboardingComplete: boolean;
  setOnboardingComplete: (complete: boolean) => void;
  chosenAccent: string;
  hasGospelModule: boolean;
  hasKidsZone: boolean;
  activeChildId: number | null;
  setActiveChildId: (id: number | null) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [profile, setProfileState] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem("royal_app_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [onboardingComplete, setOnboardingCompleteState] = useState<boolean>(() => {
    return profile?.onboardingComplete || localStorage.getItem("royal_app_onboarding_complete") === "true";
  });

  const [activeChildId, setActiveChildIdState] = useState<number | null>(() => {
    const saved = localStorage.getItem("royal_app_selected_child");
    return saved ? parseInt(saved, 10) : null;
  });

  const setProfile = (newProfile: UserProfile | null) => {
    if (newProfile) {
      localStorage.setItem("royal_app_user", JSON.stringify(newProfile));
      if (newProfile.onboardingComplete) {
        localStorage.setItem("royal_app_onboarding_complete", "true");
        setOnboardingCompleteState(true);
      }
    } else {
      localStorage.removeItem("royal_app_user");
    }
    setProfileState(newProfile);
  };

  const setOnboardingComplete = (complete: boolean) => {
    localStorage.setItem("royal_app_onboarding_complete", complete ? "true" : "false");
    setOnboardingCompleteState(complete);
  };

  const setActiveChildId = (id: number | null) => {
    if (id) {
      localStorage.setItem("royal_app_selected_child", id.toString());
    } else {
      localStorage.removeItem("royal_app_selected_child");
    }
    setActiveChildIdState(id);
  };

  return (
    <UserContext.Provider
      value={{
        profile,
        setProfile,
        onboardingComplete,
        setOnboardingComplete,
        chosenAccent: profile?.chosenAccent || "american",
        hasGospelModule: profile?.hasGospelModule || false,
        hasKidsZone: profile?.hasKidsZone || false,
        activeChildId,
        setActiveChildId,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}
