import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { ShoppingSnapshot } from '../app/useShopping'
import type { Item } from '../model/types'
import { aisleIdOf } from '../model/views'
import { deleteItems, learnAisle, updateItem } from '../storage/records'
import { Icon } from '../ui/Icon'
import { useRestoreFocus } from '../ui/useRestoreFocus'

/** Change one item. Nothing is saved until „Speichern“. */
export function ItemSheet({ item, data, onClose }: { item: Item; data: ShoppingSnapshot; onClose: () => void }) {
  const [name, setName] = useState(item.name)
  const [amount, setAmount] = useState(item.amount ?? '')
  const [note, setNote] = useState(item.note ?? '')
  const [listId, setListId] = useState(item.listId)
  /** Only a choice by hand is remembered; otherwise the aisle follows the name. */
  const [chosen, setChosen] = useState<string | null>(null)
  const sheet = useRef<HTMLFormElement>(null)
  useRestoreFocus(sheet)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      onClose()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])

  const usual = aisleIdOf({ name, amount }, data.aisles, data.learned)
  const save = async (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim()) return
    if (chosen && chosen !== usual) await learnAisle(name, chosen)
    await updateItem(item, { name: name.trim(), amount: amount.trim(), note: note.trim(), listId })
    onClose()
  }

  return (
    <div className="dialog-backdrop sheet-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <form className="sheet" role="dialog" aria-modal="true" aria-label={`${item.name} bearbeiten`} ref={sheet} onSubmit={save}>
        <div className="sheet-head">
          <h2>Artikel bearbeiten</h2>
          <button type="button" className="icon-button ghost" aria-label="Schließen" onClick={onClose}>
            <Icon name="close" size={20} />
          </button>
        </div>
        <div className="sheet-body">
          <div className="field-row name-row">
            <label className="field">
              <span>Artikel</span>
              <input type="text" value={name} onChange={(event) => setName(event.target.value)} />
            </label>
            <label className="field">
              <span>Menge</span>
              <input type="text" value={amount} placeholder="z. B. 500 g" onChange={(event) => setAmount(event.target.value)} />
            </label>
          </div>
          <label className="field">
            <span>Abteilung</span>
            <select value={chosen ?? usual} onChange={(event) => setChosen(event.target.value)}>
              {data.aisles.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>
          {chosen && chosen !== usual && name.trim() && <p className="muted small sheet-hint">„{name.trim()}“ kommt ab jetzt immer in diese Abteilung.</p>}
          {data.lists.length > 1 && (
            <label className="field">
              <span>Liste</span>
              <select value={listId} onChange={(event) => setListId(event.target.value)}>
                {data.lists.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="field">
            <span>Notiz</span>
            <input type="text" value={note} placeholder="z. B. die im grünen Karton" onChange={(event) => setNote(event.target.value)} />
          </label>
          <div className="sheet-actions">
            <button
              type="button"
              className="ghost danger"
              onClick={() => {
                void deleteItems([item])
                onClose()
              }}
            >
              <Icon name="trash" size={18} /> Löschen
            </button>
            <button type="submit" className="primary" disabled={!name.trim()}>
              Speichern
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
