import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { startList } from './app/lastList'
import { Layout } from './app/Layout'
import { useShopping } from './app/useShopping'
import { AislesPage } from './pages/AislesPage'
import { ListPage } from './pages/ListPage'
import { ListsPage } from './pages/ListsPage'
import { SettingsPage } from './settings/SettingsPage'
import { BLOCKED_EVENT } from './storage/db'

export function AppRoutes() {
  const data = useShopping()
  const blocked = useBlocked()
  if (!data.loaded) {
    return blocked ? (
      <p className="blocked-notice" role="alert">
        Die App ist noch in einem anderen Fenster oder Tab mit einer älteren Version geöffnet. Bitte schließe es, dann geht es hier weiter.
      </p>
    ) : null
  }
  const start = startList(data.lists)

  return (
    <Layout data={data}>
      <Routes>
        <Route path="/" element={<Navigate to={start ? `/liste/${start.id}` : '/listen'} replace />} />
        <Route path="/listen" element={<ListsPage data={data} />} />
        <Route path="/liste/:id" element={<ListPage data={data} />} />
        <Route path="/abteilungen" element={<AislesPage data={data} />} />
        <Route path="/einstellungen" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}

function useBlocked(): boolean {
  const [blocked, setBlocked] = useState(false)
  useEffect(() => {
    const onBlocked = () => setBlocked(true)
    window.addEventListener(BLOCKED_EVENT, onBlocked)
    return () => window.removeEventListener(BLOCKED_EVENT, onBlocked)
  }, [])
  return blocked
}
