import type { ParsedItem } from '../lib/parse'
import { productKey } from '../lib/words'
import { LIST_COLORS, OTHER_AISLE, STARTER_AISLES, type Aisle, type Item, type Learned, type ShoppingList } from '../model/types'
import { getRecord, listAll, mergeIncoming, putMany, putRecords } from './db'

export function newId(): string {
  return crypto.randomUUID()
}

/** Older than any real change: a new device must never overrule what another one renamed or sorted. */
const LONG_AGO = '2000-01-01T00:00:00.000Z'

/** The very first start (nothing ever, not even deleted) gets one list and the usual aisles. */
export async function ensureStarters(): Promise<void> {
  const [lists, aisles] = await Promise.all([listAll('lists'), listAll('aisles')])
  await mergeIncoming({
    lists: lists.length > 0 ? [] : [{ id: 'einkauf', name: 'Einkauf', color: LIST_COLORS[0], order: 1, updatedAt: LONG_AGO }],
    aisles: aisles.length > 0 ? [] : STARTER_AISLES.map((a, index) => ({ ...a, order: index + 1, updatedAt: LONG_AGO })),
  })
}

let lastOrder = 0
/** Later items sort after earlier ones. */
function nextOrder(): number {
  lastOrder = Math.max(Date.now(), lastOrder + 1)
  return lastOrder
}

const sameThing = (a: ParsedItem, b: ParsedItem) => productKey(a.name) === productKey(b.name) && (a.amount ?? '') === (b.amount ?? '')

/** Adds what is not already waiting on the list with the same amount. Returns what was added. */
export async function addItems(listId: string, parsed: ParsedItem[], existing: Item[]): Promise<Item[]> {
  const waiting: ParsedItem[] = existing.filter((i) => i.listId === listId && !i.doneAt)
  const added: Item[] = []
  for (const { name, amount, note } of parsed) {
    if (waiting.some((w) => sameThing(w, { name, amount }))) continue
    const item: Item = { id: newId(), listId, name, ...(amount ? { amount } : {}), ...(note ? { note } : {}), createdAt: new Date().toISOString(), order: nextOrder(), updatedAt: '' }
    added.push(item)
    waiting.push(item)
  }
  await putRecords('items', added)
  return added
}

export async function updateItem(item: Item, patch: Partial<Item>): Promise<void> {
  const next = { ...item, ...patch }
  // Removing a value: undefined or empty in the patch.
  for (const [key, value] of Object.entries(patch)) if (value === undefined || value === '') delete (next as Record<string, unknown>)[key]
  await putRecords('items', [next])
}

export async function setDone(item: Item, done: boolean): Promise<void> {
  await updateItem(item, { doneAt: done ? new Date().toISOString() : undefined })
}

/** A tombstone with only what other devices need to know. */
function tombstone(item: Item): Item {
  return { id: item.id, createdAt: item.createdAt, deleted: true, updatedAt: item.updatedAt } as Item
}

export async function deleteItems(items: Item[]): Promise<void> {
  await putRecords('items', items.map(tombstone))
}

/** „Aufräumen“: takes away what is in the cart. */
export async function cleanUp(items: Item[]): Promise<void> {
  await deleteItems(items.filter((i) => i.doneAt))
}

/** From now on this product stands in this aisle, on every list. */
export async function learnAisle(name: string, aisleId: string): Promise<void> {
  const id = productKey(name)
  const before = await getRecord('learned', id)
  await putRecords('learned', [{ id, name: name.trim(), aisleId, updatedAt: before?.updatedAt ?? '' }])
}

export async function forget(learned: Learned): Promise<void> {
  await putRecords('learned', [{ ...learned, deleted: true }])
}

export async function saveList(list: Partial<ShoppingList> & { name: string }, count: number): Promise<string> {
  const id = list.id ?? newId()
  await putRecords('lists', [
    { id, name: list.name.trim(), color: list.color ?? LIST_COLORS[count % LIST_COLORS.length], order: list.order ?? count + 1, updatedAt: list.updatedAt ?? '' },
  ])
  return id
}

/** The list goes, with everything on it. */
export async function deleteList(list: ShoppingList, items: Item[]): Promise<void> {
  await putMany({ lists: [{ ...list, deleted: true }], items: items.filter((i) => i.listId === list.id).map(tombstone) })
}

export async function reorder<T extends 'lists' | 'aisles'>(store: T, records: (T extends 'lists' ? ShoppingList : Aisle)[]): Promise<void> {
  await putRecords(store, records.map((r, index) => ({ ...r, order: index + 1 })) as never)
}

export async function renameAisle(aisle: Aisle, name: string): Promise<void> {
  await putRecords('aisles', [{ ...aisle, name: name.trim() }])
}

/** A new aisle comes last, but before „Sonstiges“ if that stands at the end. */
export async function addAisle(name: string, aisles: Aisle[]): Promise<void> {
  const aisle: Aisle = { id: newId(), name: name.trim(), color: STARTER_AISLES[aisles.length % (STARTER_AISLES.length - 1)].color, order: 0, updatedAt: '' }
  const at = aisles.at(-1)?.id === OTHER_AISLE ? aisles.length - 1 : aisles.length
  await reorder('aisles', [...aisles.slice(0, at), aisle, ...aisles.slice(at)])
}

/** What stood there moves to „Sonstiges“. */
export async function deleteAisle(aisle: Aisle): Promise<void> {
  if (aisle.id === OTHER_AISLE) return
  await putRecords('aisles', [{ ...aisle, deleted: true }])
}
