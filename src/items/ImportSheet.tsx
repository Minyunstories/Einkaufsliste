import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import type { ShoppingSnapshot } from '../app/useShopping'
import { isOnlyLink, readRecipe } from '../lib/recipe'
import { aisleIdOf } from '../model/views'
import { addItems, saveList } from '../storage/records'
import { Icon } from '../ui/Icon'
import { useRestoreFocus } from '../ui/useRestoreFocus'

const NEW_LIST = 'neu'

/** Paste a recipe (or a whole recipe page), leave out what is at home, done. */
export function ImportSheet({ listId, initialText, data, onClose }: { listId: string; initialText: string; data: ShoppingSnapshot; onClose: () => void }) {
  const [draft, setDraft] = useState(initialText)
  /** The text the ingredients are taken from. Typing only changes the draft, so the field does not vanish meanwhile. */
  const [text, setText] = useState(initialText)
  /** Lines switched by hand, against the suggestion. */
  const [switched, setSwitched] = useState<ReadonlySet<number>>(new Set())
  const [target, setTarget] = useState(listId)
  const [newName, setNewName] = useState('')
  const [clipboardFailed, setClipboardFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [created, setCreated] = useState<string | null>(null)
  const sheet = useRef<HTMLFormElement>(null)
  const navigate = useNavigate()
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

  // A new list is opened as soon as it is there.
  const ready = created !== null && data.lists.some((l) => l.id === created)
  useEffect(() => {
    if (!ready) return
    navigate(`/liste/${created}`)
    onClose()
  }, [ready, created, navigate, onClose])

  const found = useMemo(() => readRecipe(text), [text])
  const isChosen = (index: number) => found[index].pantry === switched.has(index)
  const chosen = found.filter((_, index) => isChosen(index))
  const change = (next: string) => {
    setDraft(next)
    setText(next)
    setSwitched(new Set())
  }
  const toggle = (index: number) => {
    const next = new Set(switched)
    if (!next.delete(index)) next.add(index)
    setSwitched(next)
  }

  const fromClipboard = async () => {
    try {
      change(await navigator.clipboard.readText())
      setClipboardFailed(false)
    } catch {
      setClipboardFailed(true)
    }
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (chosen.length === 0 || busy) return
    setBusy(true)
    const id = target === NEW_LIST ? await saveList({ name: newName.trim() || 'Rezept' }, data.lists.length) : target
    await addItems(id, chosen, data.items)
    if (id === listId) onClose()
    else setCreated(id)
  }

  return (
    <div className="dialog-backdrop sheet-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <form className="sheet" role="dialog" aria-modal="true" aria-label="Rezept einfügen" ref={sheet} onSubmit={submit}>
        <div className="sheet-head">
          <h2>Rezept einfügen</h2>
          <button type="button" className="icon-button ghost" aria-label="Schließen" onClick={onClose}>
            <Icon name="close" size={20} />
          </button>
        </div>
        <div className="sheet-body">
          {found.length === 0 && (
            <>
              <p className="muted small import-help">Kopiere auf der Rezeptseite die Zutaten oder einfach die ganze Seite. Die App sucht sich die Zutaten heraus.</p>
              {'clipboard' in navigator && (
                <button type="button" className="import-paste" onClick={() => void fromClipboard()}>
                  <Icon name="paste" size={18} /> Aus der Zwischenablage einfügen
                </button>
              )}
              {clipboardFailed && <p className="status-error">Der Browser gibt die Zwischenablage nicht frei. Füge den Text bitte unten ein.</p>}
              <label className="field">
                <span>Text</span>
                <textarea
                  rows={6}
                  value={draft}
                  placeholder={'100 g Gouda, gerieben\n1 Ei\n…'}
                  onChange={(event) => {
                    if ((event.nativeEvent as InputEvent).inputType === 'insertFromPaste') change(event.target.value)
                    else setDraft(event.target.value)
                  }}
                />
              </label>
              {text.trim() && text === draft && (
                <p className="status-error" role="status">
                  {isOnlyLink(text) ? 'Ein Link allein reicht leider nicht, Rezeptseiten lassen sich nicht direkt auslesen. Kopiere dort bitte den Text.' : 'Darin habe ich keine Zutaten gefunden.'}
                </p>
              )}
              <div className="sheet-actions">
                <span />
                <button type="button" className="primary" disabled={!draft.trim()} onClick={() => change(draft)}>
                  Zutaten suchen
                </button>
              </div>
            </>
          )}
          {found.length > 0 && (
            <>
              {found.some((f) => f.pantry) && <p className="muted small import-help">Kleine Mengen wie Salz und Gewürze sind abgewählt, die hast du meist da. Tippe an, was trotzdem mit soll.</p>}
              <ul className="item-list">
                {found.map((item, index) => {
                  const on = isChosen(index)
                  const aisle = data.aisles.find((a) => a.id === aisleIdOf(item, data.aisles, data.learned))
                  return (
                    <li key={index} className="item-row">
                      <button type="button" className={`item-main${on ? '' : ' left-out'}`} role="checkbox" aria-checked={on} onClick={() => toggle(index)}>
                        <span className={`check${on ? ' chosen' : ''}`} aria-hidden="true">
                          <Icon name="check" size={16} />
                        </span>
                        <span className="item-text">
                          <span className="item-name">{item.name}</span>
                          <span className="item-note">
                            <span className="cat-dot" style={{ background: aisle?.color }} /> {aisle?.name}
                            {item.note && ` · ${item.note}`}
                          </span>
                        </span>
                        {item.amount && <span className="item-amount">{item.amount}</span>}
                      </button>
                    </li>
                  )
                })}
              </ul>
              <label className="field">
                <span>Auf die Liste</span>
                <select value={target} onChange={(event) => setTarget(event.target.value)}>
                  {data.lists.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                  <option value={NEW_LIST}>Neue Liste …</option>
                </select>
              </label>
              {target === NEW_LIST && (
                <label className="field">
                  <span>Name der neuen Liste</span>
                  <input type="text" value={newName} placeholder="z. B. Pizzaschnecken" onChange={(event) => setNewName(event.target.value)} />
                </label>
              )}
              <div className="sheet-actions import-actions">
                <button type="button" className="ghost" onClick={() => change('')}>
                  Anderer Text
                </button>
                <button type="submit" className="primary" disabled={chosen.length === 0 || busy}>
                  {chosen.length === 1 ? '1 Artikel' : `${chosen.length} Artikel`} hinzufügen
                </button>
              </div>
            </>
          )}
        </div>
      </form>
    </div>
  )
}
