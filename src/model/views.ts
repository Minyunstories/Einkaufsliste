import { classify } from '../lib/classify'
import { productKey } from '../lib/words'
import { OTHER_AISLE, type Aisle, type Item, type Learned } from './types'

/** What was chosen by hand counts first, then the dictionary. An aisle that is gone means „Sonstiges“. */
export function aisleIdOf(product: Pick<Item, 'name' | 'amount'>, aisles: Aisle[], learned: Learned[]): string {
  const key = productKey(product.name)
  const id = learned.find((l) => l.id === key)?.aisleId ?? classify(product.name, product.amount)
  return id && aisles.some((a) => a.id === id) ? id : OTHER_AISLE
}

export interface AisleGroup {
  aisle: Aisle
  items: Item[]
}

/** What is still to buy, in the order of the way through the shop. Empty aisles are left out. */
export function groupByAisle(items: Item[], aisles: Aisle[], learned: Learned[]): AisleGroup[] {
  const groups = new Map<string, Item[]>()
  for (const item of items) {
    if (item.doneAt) continue
    const id = aisleIdOf(item, aisles, learned)
    groups.set(id, [...(groups.get(id) ?? []), item])
  }
  return aisles.filter((a) => groups.has(a.id)).map((aisle) => ({ aisle, items: groups.get(aisle.id)!.sort((a, b) => a.order - b.order) }))
}

/** In the cart, the latest first. */
export function inCart(items: Item[]): Item[] {
  return items.filter((i) => i.doneAt).sort((a, b) => (a.doneAt! < b.doneAt! ? 1 : -1))
}

export function itemsIn(items: Item[], listId: string): Item[] {
  return items.filter((i) => i.listId === listId)
}

export function openCount(items: Item[], listId: string): number {
  return items.filter((i) => i.listId === listId && !i.doneAt).length
}
