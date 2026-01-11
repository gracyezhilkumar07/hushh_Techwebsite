import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Loader2, Sparkles } from "lucide-react";

// Variant interface for genetic variations
export interface Variant {
  id: string;
  name: string;
  previewUrl: string; // The screenshot URL from Supabase
  score: number;      // The Gemini 2.0 Score (0-100)
  status: 'pending' | 'completed' | 'error';
  code?: Record<string, string>; // file path -> content
}

interface GeneticSelectorProps {
  variants: Variant[];
  onSelect: (variant: Variant) => void;
  selectedId: string | null;
  isLoading?: boolean;
}

/**
 * GeneticSelector - The "God Mode" UI
 * 
 * Displays 4 genetic variations at the bottom of the screen.
 * Each card shows a screenshot preview and the AI-scored fitness.
 * Users can click to select the "winning" design.
 */
export function GeneticSelector({ 
  variants, 
  onSelect, 
  selectedId,
  isLoading = false 
}: GeneticSelectorProps) {
  // Don't render if no variants yet
  if (variants.length === 0 && !isLoading) {
    return null;
  }

  return (
    <div className="fixed bottom-8 left-0 right-0 flex justify-center gap-4 px-4 z-50">
      <AnimatePresence mode="popLayout">
        {/* Loading skeleton when waiting for variations */}
        {isLoading && variants.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="flex gap-4"
          >
            {[1, 2, 3, 4].map((i) => (
              <div 
                key={`skeleton-${i}`}
                className="w-48 h-32 rounded-xl bg-gradient-to-br from-purple-500/10 to-cyan-500/10 
                           border border-white/10 animate-pulse flex items-center justify-center"
              >
                <Loader2 className="w-6 h-6 animate-spin text-purple-400/50" />
              </div>
            ))}
          </motion.div>
        )}

        {/* Actual variants */}
        {variants.map((variant, index) => (
          <motion.div
            key={variant.id}
            layoutId={variant.id}
            initial={{ opacity: 0, y: 100, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            transition={{ 
              delay: index * 0.1,
              type: "spring",
              stiffness: 300,
              damping: 25
            }}
            onClick={() => onSelect(variant)}
            className={`
              relative group cursor-pointer overflow-hidden rounded-xl border-2 
              ${selectedId === variant.id 
                ? 'border-purple-500 shadow-[0_0_30px_rgba(139,92,246,0.5)]' 
                : 'border-white/10 hover:border-white/30'}
              bg-black/60 backdrop-blur-xl w-48 h-32 transition-all duration-300
              hover:scale-105 hover:shadow-lg
            `}
          >
            {/* Screenshot Preview */}
            {variant.status === 'completed' ? (
              <img 
                src={variant.previewUrl} 
                alt={variant.name} 
                className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" 
              />
            ) : variant.status === 'error' ? (
              <div className="flex items-center justify-center h-full bg-red-500/10">
                <span className="text-red-400 text-xs">Error</span>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <Loader2 className="w-6 h-6 animate-spin text-purple-400/50" />
              </div>
            )}

            {/* Score Badge */}
            {variant.score > 0 && (
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute top-2 right-2 bg-green-500/20 text-green-400 text-xs font-mono 
                           px-2 py-0.5 rounded-full border border-green-500/30 flex items-center gap-1"
              >
                <Sparkles size={10} /> {variant.score}%
              </motion.div>
            )}

            {/* Selected checkmark */}
            {selectedId === variant.id && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute top-2 left-2 bg-purple-500 rounded-full p-1"
              >
                <Check size={12} className="text-white" />
              </motion.div>
            )}

            {/* Label */}
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black to-transparent p-3">
              <p className="text-white text-xs font-bold uppercase tracking-wider truncate">
                {variant.name}
              </p>
            </div>

            {/* Hover glow effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/0 to-cyan-500/0 
                            group-hover:from-purple-500/10 group-hover:to-cyan-500/10 transition-all" />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export default GeneticSelector;
