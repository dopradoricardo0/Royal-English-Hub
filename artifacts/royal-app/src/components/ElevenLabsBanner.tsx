import { useState, useEffect } from "react";
import { X } from "lucide-react";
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
          className="sticky top-0 z-[100] flex items-start gap-3 px-4 py-3 text-sm"
          style={{
            background: 'rgba(201,168,76,0.1)',
            borderBottom: '1px solid rgba(201,168,76,0.3)',
            color: '#C9A84C',
          }}
        >
          <span className="text-base shrink-0 mt-0.5">🔑</span>
          <div className="flex-1 leading-tight text-xs">
            Configure sua API key da ElevenLabs em{' '}
            <code className="bg-black/30 px-1 rounded text-[#F5D17A]">VITE_ELEVENLABS_API_KEY</code>{' '}
            para ativar as vozes reais. Usando síntese local como fallback.
          </div>
          <button onClick={handleDismiss} className="opacity-70 hover:opacity-100 transition-opacity shrink-0">
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
