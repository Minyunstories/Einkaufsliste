import type { ShoppingList } from '../model/types'

const KEY = 'ek.last'

export function rememberList(id: string): void {
  localStorage.setItem(KEY, id)
}

/** The list to start with: the one used last on this device, otherwise the first. */
export function startList(lists: ShoppingList[]): ShoppingList | undefined {
  const last = localStorage.getItem(KEY)
  return lists.find((l) => l.id === last) ?? lists[0]
}
