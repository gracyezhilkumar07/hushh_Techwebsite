import type { ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

interface RouteTransitionProps {
  children: ReactNode;
  transitionKey: string;
}

const TRANSITION_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function RouteTransition({
  children,
  transitionKey,
}: RouteTransitionProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return (
      <div
        className="w-full"
        data-testid="route-transition-shell"
        data-transition-mode="reduced"
      >
        {children}
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={transitionKey}
        className="w-full"
        data-testid="route-transition-shell"
        data-transition-mode="animated"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{
          duration: 0.28,
          ease: TRANSITION_EASE,
        }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
