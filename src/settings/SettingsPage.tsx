import { useState } from 'react'
import { downloadBackup } from '../sync/backup'
import { SyncSection } from './SyncSection'
import './settings.css'

export function SettingsPage() {
  const [backup, setBackup] = useState<'idle' | 'packing' | 'failed'>('idle')
  const download = async () => {
    setBackup('packing')
    try {
      await downloadBackup()
      setBackup('idle')
    } catch {
      setBackup('failed')
    }
  }

  return (
    <div className="page settings-page">
      <header className="page-head">
        <h1>Einstellungen</h1>
      </header>
      <SyncSection />
      <section className="settings-section" aria-labelledby="tips-heading">
        <h2 id="tips-heading">Schneller ans Ziel</h2>
        <ul className="tips">
          <li>
            <strong>Mehrere auf einmal:</strong> „2 l Milch, 6 Eier, Brot“.
          </li>
          <li>
            <strong>Rezept übernehmen:</strong> auf der Rezeptseite die Zutaten (oder einfach alles) kopieren und auf der Liste über „Rezept“ einfügen.
          </li>
          <li>
            <strong>Falsche Abteilung?</strong> Drei Punkte antippen und die richtige wählen. Die App merkt sie sich für diesen Artikel.
          </li>
          <li>
            <strong>Am PC:</strong> <kbd>N</kbd> oder <kbd>Q</kbd> springt ins Eingabefeld.
          </li>
        </ul>
      </section>
      <section className="settings-section" aria-labelledby="backup-heading">
        <h2 id="backup-heading">Sicherung</h2>
        <p className="muted small">Alle Listen als ZIP-Datei zum Aufbewahren, in derselben Form wie im Repository. Ohne Zugangsschlüssel.</p>
        <div className="button-row">
          <button onClick={() => void download()} disabled={backup === 'packing'}>
            {backup === 'packing' ? 'Wird gepackt …' : 'Sicherung herunterladen'}
          </button>
        </div>
        {backup === 'failed' && (
          <p className="status-error" role="alert">
            Die Sicherung konnte nicht erstellt werden.
          </p>
        )}
      </section>
    </div>
  )
}
