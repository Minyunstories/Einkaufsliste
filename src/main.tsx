import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import '@fontsource/plus-jakarta-sans/latin-400.css'
import '@fontsource/plus-jakarta-sans/latin-500.css'
import '@fontsource/plus-jakarta-sans/latin-600.css'
import '@fontsource/plus-jakarta-sans/latin-700.css'
import '@fontsource/plus-jakarta-sans/latin-800.css'
import './styles/theme.css'
import { registerSW } from 'virtual:pwa-register'
import { AppRoutes } from './App'
import { isIdle } from './app/idle'
import { announceUpdate, UpdateNotice } from './app/UpdateNotice'
import { SyncProvider } from './sync/SyncProvider'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HashRouter>
      <SyncProvider>
        <AppRoutes />
        <UpdateNotice />
      </SyncProvider>
    </HashRouter>
  </React.StrictMode>,
)

// Offline use and installation. A new version is taken over right away, unless that would interrupt: then it is offered.
if ('serviceWorker' in navigator) {
  const applyUpdate = registerSW({
    onNeedRefresh() {
      if (isIdle()) void applyUpdate(true)
      else announceUpdate(() => void applyUpdate(true))
    },
    onRegisteredSW(_url, registration) {
      // An app left open never asks by itself: look when it comes back into view, and every hour.
      const look = () => {
        if (registration && document.visibilityState === 'visible' && navigator.onLine) void registration.update().catch(() => {})
      }
      document.addEventListener('visibilitychange', look)
      setInterval(look, 60 * 60_000)
    },
  })
}
