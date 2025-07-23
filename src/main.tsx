import { createRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import { initSentry } from './config/sentry'
import { initGTM } from './utils/analytics'
import App from './App.tsx'
import './index.css'

// Initialize monitoring and analytics
initSentry()
if (import.meta.env.VITE_GTM_ID) {
  initGTM(import.meta.env.VITE_GTM_ID)
}

createRoot(document.getElementById("root")!).render(
  <HelmetProvider>
    <App />
  </HelmetProvider>
);
