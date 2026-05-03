/**
 * Route-level loading fallback for React.lazy / Suspense.
 *
 * Matches the repo's existing spinner pattern (border-t-hushh-blue animate-spin)
 * while reserving the full content height to prevent layout shift.
 * Navbar and Footer render outside this — only the content area shows the spinner.
 */
export default function PageLoadingFallback() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      {/* Spinner — same pattern used in ProtectedRoute, AuthRequiredRoute, onboarding pages */}
      <div className="w-10 h-10 border-[3px] border-gray-200 border-t-hushh-blue rounded-full animate-spin" />
      <p className="mt-4 text-sm text-gray-400 font-medium">Loading…</p>
    </div>
  );
}
