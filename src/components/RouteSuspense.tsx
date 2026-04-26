import type { ReactNode } from 'react';
import { Suspense } from 'react';

interface RouteSuspenseProps {
  children: ReactNode;
}

const RouteFallback = () => (
  <div
    className="min-h-screen bg-black text-white flex items-center justify-center"
    data-testid="route-loading-fallback"
    role="status"
    aria-live="polite"
    aria-label="Loading page"
  >
    <div className="flex items-center gap-3">
      <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
      <span className="text-sm font-medium tracking-wide">Loading...</span>
    </div>
  </div>
);

export default function RouteSuspense({ children }: RouteSuspenseProps) {
  return <Suspense fallback={<RouteFallback />}>{children}</Suspense>;
}
