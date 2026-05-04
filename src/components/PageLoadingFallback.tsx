/**
 * Route-level loading fallback for React.lazy / Suspense.
 *
 * Matches the repo's existing spinner pattern (border-t-hushh-blue animate-spin)
 * while reserving the full content height to prevent layout shift.
 * Navbar and Footer render outside this — only the content area shows the spinner.
 */
import { motion } from 'framer-motion';

export default function PageLoadingFallback() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] animate-in fade-in duration-700">
      <div className="relative flex items-center justify-center">
        {/* Outer glowing ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 border-2 border-[#2F80ED]/10 border-t-[#2F80ED] rounded-full"
        />
        
        {/* Inner pulsing logo or circle */}
        <motion.div
          animate={{ scale: [0.9, 1.1, 0.9] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute w-8 h-8 bg-[#2F80ED]/20 rounded-full flex items-center justify-center"
        >
          <div className="w-4 h-4 bg-[#2F80ED] rounded-full" />
        </motion.div>
      </div>
      
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-8 flex flex-col items-center"
      >
        <span className="text-[13px] font-bold tracking-[0.2em] text-gray-900 uppercase">
          Hushh
        </span>
        <span className="mt-1 text-[11px] text-gray-400 font-medium">
          Loading premium experience...
        </span>
      </motion.div>
    </div>
  );
}

