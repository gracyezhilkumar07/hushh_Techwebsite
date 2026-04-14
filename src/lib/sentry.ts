import * as Sentry from '@sentry/react';

export const initSentry = () => {
  // Only initialize in production — never in dev
  if (import.meta.env.PROD && import.meta.env.VITE_SENTRY_DSN) {
    Sentry.init({
      dsn: import.meta.env.VITE_SENTRY_DSN,
      environment: import.meta.env.MODE,
      tracesSampleRate: 0.2,       // capture 20% of transactions
      replaysOnErrorSampleRate: 1.0, // capture 100% of error replays
      integrations: [
        Sentry.browserTracingIntegration(),
        Sentry.replayIntegration({
          maskAllText: true,         // privacy: mask all text in replays
          blockAllMedia: true,       // privacy: block all media in replays
        }),
      ],
    });
  }
};