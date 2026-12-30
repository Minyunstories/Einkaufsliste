import type { Item } from '../model/types'
import { setDone } from '../storage/records'
import { Icon } from '../ui/Icon'

/** The whole line checks the item: easy to hit with one hand on the trolley. The dots open it. */
export function ItemRow({ item, onOpen }: { item: Item; onOpen: (item: Item) => void }) {
  const done = !!item.doneAt
  return (
    <li className={`item-row${done ? ' done' : ''}`}>
      <button type="button" className="item-main" role="checkbox" aria-checked={done} onClick={() => void setDone(item, !done)}>
        <span className={`check${done ? ' checked' : ''}`} aria-hidden="true">
          <Icon name="check" size={16} />
        </span>
        <span className="item-text">
          <span className="item-name">{item.name}</span>
          {item.note && <span className="item-note">{item.note}</span>}
        </span>
        {item.amount && <span className="item-amount">{item.amount}</span>}
      </button>
      <button type="button" className="icon-button ghost item-more" aria-label={`${item.name} bearbeiten`} onClick={() => onOpen(item)}>
        <Icon name="more" size={20} />
      </button>
    </li>
  )
}
