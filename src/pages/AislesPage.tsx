import { useState } from 'react'
import type { ShoppingSnapshot } from '../app/useShopping'
import { OTHER_AISLE, type Aisle } from '../model/types'
import { addAisle, deleteAisle, forget, renameAisle, reorder } from '../storage/records'
import { ConfirmDialog, PromptDialog } from '../ui/Dialogs'
import { Icon } from '../ui/Icon'
import { moved } from '../ui/moved'

/** The way through the shop: the lists follow this order. */
export function AislesPage({ data }: { data: ShoppingSnapshot }) {
  const [naming, setNaming] = useState<Aisle | 'new' | null>(null)
  const [removing, setRemoving] = useState<Aisle | null>(null)
  const { aisles, learned } = data

  return (
    <div className="page">
      <header className="page-head">
        <h1>Abteilungen</h1>
      </header>
      <p className="muted page-sub">Bring sie in die Reihenfolge, in der du durch deinen Supermarkt läufst. Deine Listen sortieren sich danach.</p>
      <ol className="manage-list">
        {aisles.map((aisle, index) => (
          <li key={aisle.id} className="manage-row">
            <span className="aisle-number">{index + 1}</span>
            <span className="cat-dot big" style={{ background: aisle.color }} />
            <span className="manage-name">{aisle.name}</span>
            <button type="button" className="icon-button ghost" aria-label={`${aisle.name} nach oben`} disabled={index === 0} onClick={() => void reorder('aisles', moved(aisles, index, -1))}>
              <Icon name="up" size={18} />
            </button>
            <button type="button" className="icon-button ghost" aria-label={`${aisle.name} nach unten`} disabled={index === aisles.length - 1} onClick={() => void reorder('aisles', moved(aisles, index, 1))}>
              <Icon name="down" size={18} />
            </button>
            <button type="button" className="icon-button ghost" aria-label={`${aisle.name} umbenennen`} onClick={() => setNaming(aisle)}>
              <Icon name="edit" size={18} />
            </button>
            <button type="button" className="icon-button ghost" aria-label={`${aisle.name} löschen`} disabled={aisle.id === OTHER_AISLE} onClick={() => setRemoving(aisle)}>
              <Icon name="trash" size={18} />
            </button>
          </li>
        ))}
      </ol>
      <button type="button" className="ghost add-link" onClick={() => setNaming('new')}>
        <Icon name="plus" size={18} /> Neue Abteilung
      </button>

      {learned.length > 0 && (
        <section aria-labelledby="learned-heading">
          <h2 id="learned-heading" className="section-title">
            Von dir gemerkt
          </h2>
          <ul className="manage-list">
            {learned.map((entry) => (
              <li key={entry.id} className="manage-row">
                <span className="manage-name">
                  {entry.name} <span className="muted">→ {aisles.find((a) => a.id === entry.aisleId)?.name ?? 'Sonstiges'}</span>
                </span>
                <button type="button" className="icon-button ghost" aria-label={`${entry.name} vergessen`} onClick={() => void forget(entry)}>
                  <Icon name="close" size={18} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {naming && (
        <PromptDialog
          heading={naming === 'new' ? 'Neue Abteilung' : 'Abteilung umbenennen'}
          initialValue={naming === 'new' ? '' : naming.name}
          confirmLabel="Speichern"
          onCancel={() => setNaming(null)}
          onConfirm={(name) => {
            if (name.trim()) void (naming === 'new' ? addAisle(name, aisles) : renameAisle(naming, name))
            setNaming(null)
          }}
        />
      )}
      {removing && (
        <ConfirmDialog
          message={`Abteilung „${removing.name}“ löschen?`}
          detail="Was dort steht, wandert zu „Sonstiges“."
          confirmLabel="Löschen"
          onCancel={() => setRemoving(null)}
          onConfirm={() => {
            void deleteAisle(removing)
            setRemoving(null)
          }}
        />
      )}
    </div>
  )
}
