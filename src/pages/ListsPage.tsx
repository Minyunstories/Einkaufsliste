import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { ShoppingSnapshot } from '../app/useShopping'
import { LIST_COLORS, type ShoppingList } from '../model/types'
import { itemsIn, openCount } from '../model/views'
import { deleteList, reorder, saveList } from '../storage/records'
import { ConfirmDialog, PromptDialog } from '../ui/Dialogs'
import { Icon } from '../ui/Icon'
import { moved } from '../ui/moved'

export function ListsPage({ data }: { data: ShoppingSnapshot }) {
  const [naming, setNaming] = useState<ShoppingList | 'new' | null>(null)
  const [removing, setRemoving] = useState<ShoppingList | null>(null)
  const navigate = useNavigate()
  const { lists } = data
  // A new list is opened as soon as it is there; before that its page would send us back here.
  const [created, setCreated] = useState<string | null>(null)
  const ready = created !== null && lists.some((l) => l.id === created)
  useEffect(() => {
    if (ready) navigate(`/liste/${created}`)
  }, [ready, created, navigate])
  const nextColor = (color: string) => LIST_COLORS[(LIST_COLORS.indexOf(color as never) + 1) % LIST_COLORS.length]

  return (
    <div className="page">
      <header className="page-head">
        <h1>Listen</h1>
      </header>
      {lists.length === 0 && <p className="muted">Noch keine Liste. Leg deine erste an.</p>}
      <ul className="manage-list">
        {lists.map((list, index) => (
          <li key={list.id} className="manage-row">
            <button type="button" className="color-dot" style={{ background: list.color }} aria-label={`Farbe von ${list.name} wechseln`} onClick={() => void saveList({ ...list, color: nextColor(list.color) }, lists.length)} />
            <Link to={`/liste/${list.id}`} className="manage-name">
              {list.name} <span className="count">{openCount(data.items, list.id) || ''}</span>
            </Link>
            <button type="button" className="icon-button ghost" aria-label={`${list.name} nach oben`} disabled={index === 0} onClick={() => void reorder('lists', moved(lists, index, -1))}>
              <Icon name="up" size={18} />
            </button>
            <button type="button" className="icon-button ghost" aria-label={`${list.name} nach unten`} disabled={index === lists.length - 1} onClick={() => void reorder('lists', moved(lists, index, 1))}>
              <Icon name="down" size={18} />
            </button>
            <button type="button" className="icon-button ghost" aria-label={`${list.name} umbenennen`} onClick={() => setNaming(list)}>
              <Icon name="edit" size={18} />
            </button>
            <button type="button" className="icon-button ghost" aria-label={`${list.name} löschen`} onClick={() => setRemoving(list)}>
              <Icon name="trash" size={18} />
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="ghost add-link" onClick={() => setNaming('new')}>
        <Icon name="plus" size={18} /> Neue Liste
      </button>
      {naming && (
        <PromptDialog
          heading={naming === 'new' ? 'Neue Liste' : 'Liste umbenennen'}
          initialValue={naming === 'new' ? '' : naming.name}
          confirmLabel="Speichern"
          onCancel={() => setNaming(null)}
          onConfirm={(name) => {
            setNaming(null)
            if (!name.trim()) return
            if (naming === 'new') void saveList({ name }, lists.length).then(setCreated)
            else void saveList({ ...naming, name }, lists.length)
          }}
        />
      )}
      {removing && (
        <ConfirmDialog
          message={`Liste „${removing.name}“ löschen?`}
          detail={itemsIn(data.items, removing.id).length > 0 ? 'Alles, was darauf steht, wird mit gelöscht.' : undefined}
          confirmLabel="Löschen"
          onCancel={() => setRemoving(null)}
          onConfirm={() => {
            void deleteList(removing, data.items)
            setRemoving(null)
          }}
        />
      )}
    </div>
  )
}
