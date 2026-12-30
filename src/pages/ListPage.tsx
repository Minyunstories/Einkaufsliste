import { useCallback, useEffect, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { rememberList } from '../app/lastList'
import type { ShoppingSnapshot } from '../app/useShopping'
import { ItemRow } from '../items/ItemRow'
import { ItemSheet } from '../items/ItemSheet'
import { ImportSheet } from '../items/ImportSheet'
import { QuickAdd } from '../items/QuickAdd'
import { OTHER_AISLE } from '../model/types'
import { groupByAisle, inCart, itemsIn } from '../model/views'
import { cleanUp } from '../storage/records'
import { Icon } from '../ui/Icon'

export function ListPage({ data }: { data: ShoppingSnapshot }) {
  const { id = '' } = useParams()
  const [openId, setOpenId] = useState<string | null>(null)
  /** The text to import; null while the window is closed. */
  const [importing, setImporting] = useState<string | null>(null)
  const closeImport = useCallback(() => setImporting(null), [])
  const close = useCallback(() => setOpenId(null), [])
  const list = data.lists.find((l) => l.id === id)
  const known = !!list
  useEffect(() => {
    if (known) rememberList(id)
  }, [id, known])
  if (!list) return <Navigate to="/listen" replace />

  const items = itemsIn(data.items, id)
  const groups = groupByAisle(items, data.aisles, data.learned)
  const cart = inCart(items)
  const open = items.find((i) => i.id === openId)

  return (
    <div className="page">
      <header className="page-head">
        <span className="cat-dot big" style={{ background: list.color }} />
        <h1>{list.name}</h1>
        <button type="button" className="import-button" onClick={() => setImporting('')}>
          <Icon name="paste" size={18} /> Rezept
        </button>
      </header>
      <QuickAdd key={list.id} listId={list.id} listName={list.name} data={data} onPasteLines={setImporting} />

      {items.length === 0 && <p className="muted empty small">Hier ist noch nichts. Schreib oben hinein, was du brauchst, auch mehrere Sachen mit Komma getrennt.</p>}
      {groups.length === 0 && cart.length > 0 && <p className="all-done">Alles im Wagen.</p>}

      {groups.map(({ aisle, items: inside }) => (
        <section key={aisle.id} className="aisle" aria-label={aisle.name}>
          <h2 className="aisle-head">
            <span className="cat-dot" style={{ background: aisle.color }} />
            {aisle.name}
            <span className="count">{inside.length}</span>
          </h2>
          <ul className="item-list">
            {inside.map((item) => (
              <ItemRow key={item.id} item={item} onOpen={(i) => setOpenId(i.id)} />
            ))}
          </ul>
          {aisle.id === OTHER_AISLE && <p className="muted small aisle-hint">Tippe auf die drei Punkte und wähle die Abteilung. Die App merkt sie sich.</p>}
        </section>
      ))}

      {cart.length > 0 && (
        <section className="aisle cart" aria-label="Im Wagen">
          <div className="cart-head">
            <h2 className="aisle-head">
              <Icon name="cart" size={18} />
              Im Wagen
              <span className="count">{cart.length}</span>
            </h2>
            <button type="button" className="cleanup" onClick={() => void cleanUp(items)}>
              <Icon name="broom" size={18} />
              Aufräumen
            </button>
          </div>
          <ul className="item-list">
            {cart.map((item) => (
              <ItemRow key={item.id} item={item} onOpen={(i) => setOpenId(i.id)} />
            ))}
          </ul>
        </section>
      )}
      {importing !== null && <ImportSheet listId={list.id} initialText={importing} data={data} onClose={closeImport} />}
      {open && <ItemSheet key={open.id} item={open} data={data} onClose={close} />}
    </div>
  )
}
