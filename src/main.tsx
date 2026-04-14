import React from 'react'
import ReactDOM from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import { ColorModeScript } from '@chakra-ui/react'
import ErrorBoundary from './components/ErrorBoundary'
import { initSentry } from './lib/sentry'
import App from './App.tsx'
import './index.css'
import './i18n'
import theme from './theme'

import "@fontsource/dm-sans/400.css"
import "@fontsource/dm-sans/500.css"
import "@fontsource/dm-sans/600.css"
import "@fontsource/dm-sans/700.css"

  // ─── App Version ────────────────────────────────────────────────────────────
  // Expose version globally so team can check via DevTools console:
  //   Type: __HUSHH_VERSION__  →  { version, built, commit }
  // This survives production minification (unlike console.log which is stripped)
  ; (window as any).__HUSHH_VERSION__ = {
    version: __APP_VERSION__,
    built: __BUILD_TIMESTAMP__,
    commit: __GIT_COMMIT__,
  }

function upsertMeta(name: string, content: string) {
  let meta = document.querySelector(`meta[name="${name}"]`)

  if (!meta) {
    meta = document.createElement("meta")
    meta.setAttribute("name", name)
    document.head.appendChild(meta)
  }

  meta.setAttribute("content", content)
}

upsertMeta("app-version", __APP_VERSION__)
upsertMeta("build-commit", __GIT_COMMIT__)
upsertMeta("deploy-verified", __BUILD_TIMESTAMP__)

// Initialize Sentry before render so all errors are captured from the start
initSentry()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ColorModeScript initialColorMode={theme.config.initialColorMode} />
    <ErrorBoundary>
      <HelmetProvider>
        <App />
      </HelmetProvider>
    </ErrorBoundary>
  </React.StrictMode>,
)