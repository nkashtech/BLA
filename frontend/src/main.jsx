import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App'
import { LangProvider } from './learn/lang'
import { ProgressProvider } from './learn/store'
import { AuthProvider } from './learn/auth'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <LangProvider>
        <ProgressProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </ProgressProvider>
      </LangProvider>
      <Toaster position="top-center" toastOptions={{ className: 'liquid liquid-strong', style: { fontSize: 14, fontWeight: 600, borderRadius: 20, background: 'transparent', color: 'rgb(var(--ink))' } }} />
    </BrowserRouter>
  </React.StrictMode>,
)

// Lets the app open offline and be installed on phones. Only in the built site, so development always shows fresh code.
if ('serviceWorker' in navigator && import.meta.env.PROD && !window.Capacitor) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
}
