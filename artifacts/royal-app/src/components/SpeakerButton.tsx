import { useVoice } from "@/hooks/useVoice";
import { Volume2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface SpeakerButtonProps {
  text: string;
  accent?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  slow?: boolean;
}

export function SpeakerButton({ text, accent, size = "md", className, slow = false }: SpeakerButtonProps) {
  const { playAudio, isPlaying } = useVoice(accent);

  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-10 h-10",
    lg: "w-14 h-14"
  };

  const iconClasses = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-7 h-7"
  };

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!isPlaying) {
          playAudio(text, slow);
        }
      }}
      disabled={isPlaying}
      className={cn(
        "rounded-full flex items-center justify-center transition-all",
        "bg-secondary/50 hover:bg-secondary border border-border/50",
        isPlaying ? "text-primary border-primary animate-pulse" : "text-foreground",
        sizeClasses[size],
        className
      )}
      data-testid={`btn-speaker-${text.slice(0, 10).replace(/\s+/g, '-')}`}
    >
      {isPlaying ? (
        <Loader2 className={cn("animate-spin", iconClasses[size])} />
      ) : (
        <Volume2 className={iconClasses[size]} />
      )}
    </button>
  );
}
