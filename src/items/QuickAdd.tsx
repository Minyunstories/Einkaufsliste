import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react'
import type { ShoppingSnapshot } from '../app/useShopping'
import { parseItems } from '../lib/parse'
import { aisleIdOf } from '../model/views'
import { addItems } from '../storage/records'
import { Icon } from '../ui/Icon'

/** One line for one or many things: „2 l Milch, Eier, Brot“. The chips show where each will stand. */
export function QuickAdd({ listId, listName, data }: { listId: string; listName: string; data: ShoppingSnapshot }) {
  const [text, setText] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const id = useId()
  const parsed = useMemo(() => parseItems(text), [text])

  // On the PC: n or q jumps into the line, as in the ToDo app.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented || (event.key !== 'n' && event.key !== 'q')) return
      if ((event.target as HTMLElement).closest('input, textarea, select, [role="dialog"]')) return
      event.preventDefault()
      input.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (parsed.length === 0) return
    setText('')
    input.current?.focus()
    const added = await addItems(listId, parsed, data.items)
    setMessage(added.length === 0 ? 'Steht schon auf der Liste.' : null)
  }

  return (
    <form className="quick-add" onSubmit={submit}>
      <div className="quick-line">
        <label htmlFor={id} className="visually-hidden">
          Neuer Artikel
        </label>
        <input
          id={id}
          ref={input}
          type="text"
          value={text}
          enterKeyHint="done"
          autoComplete="off"
          placeholder={`Auf „${listName}“, z. B. 2 l Milch, Äpfel`}
          onChange={(event) => {
            setText(event.target.value)
            setMessage(null)
          }}
          onPaste={(event) => {
            // A one-line field would glue pasted lines together.
            const pasted = event.clipboardData.getData('text')
            if (!/\n/.test(pasted.trim())) return
            event.preventDefault()
            const { selectionStart, selectionEnd, value } = event.currentTarget
            setText(value.slice(0, selectionStart ?? 0) + pasted.trim().replace(/\s*[\r\n]+\s*/g, '; ') + value.slice(selectionEnd ?? value.length))
          }}
        />
        <button type="submit" className="primary add-button" disabled={parsed.length === 0} aria-label="Hinzufügen">
          <Icon name="plus" size={22} />
        </button>
      </div>
      {message && (
        <p className="muted small quick-message" role="status">
          {message}
        </p>
      )}
      {parsed.length > 0 && (
        <div className="chips">
          {parsed.map((item, index) => {
            const aisle = data.aisles.find((a) => a.id === aisleIdOf(item, data.aisles, data.learned))
            return (
              <span key={index} className="chip">
                <span className="cat-dot" style={{ background: aisle?.color }} />
                {parsed.length > 1 && `${item.name} → `}
                {aisle?.name}
              </span>
            )
          })}
        </div>
      )}
    </form>
  )
}
