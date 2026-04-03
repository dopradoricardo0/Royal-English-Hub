import { useState, useEffect } from "react";
import { AlertCircle, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function ElevenLabsBanner() {
  const [isVisible, setIsVisible] = useState(false);
  
  useEffect(() => {
    const hasKey = !!import.meta.env.VITE_ELEVENLABS_API_KEY;
    const dismissed = localStorage.getItem("elevenlabs_banner_dismissed") === "true";
    if (!hasKey && !dismissed) {
      setIsVisible(true);
    }
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    localStorage.setItem("elevenlabs_banner_dismissed", "true");
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="bg-yellow-500/20 border-b border-yellow-500/50 p-3 text-yellow-200 text-sm flex items-start gap-3 sticky top-0 z-[100]"
        >
          <AlertCircle className="w-5 h-5 shrink-0 text-yellow-400 mt-0.5" />
          <div className="flex-1 leading-tight">
            Configure sua API key da ElevenLabs em <code className="bg-black/30 px-1 rounded">VITE_ELEVENLABS_API_KEY</code> para ativar as vozes reais. Usando síntese local como fallback.
          </div>
          <button onClick={handleDismiss} className="text-yellow-400 hover:text-yellow-200">
            <X className="w-5 h-5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
