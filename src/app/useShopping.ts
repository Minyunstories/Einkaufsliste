import { useEffect, useState } from 'react'
import type { Aisle, Item, Learned, ShoppingList } from '../model/types'
import { CHANGED_EVENT, listLive, SYNCED_EVENT } from '../storage/db'
import { ensureStarters } from '../storage/records'

export interface ShoppingSnapshot {
  loaded: boolean
  lists: ShoppingList[]
  items: Item[]
  /** In the order of the way through the shop. */
  aisles: Aisle[]
  /** Aisles chosen by hand. */
  learned: Learned[]
}

const EMPTY: ShoppingSnapshot = { loaded: false, lists: [], items: [], aisles: [], learned: [] }

const inOrder = (a: { order: number; name: string }, b: { order: number; name: string }) => a.order - b.order || a.name.localeCompare(b.name, 'de')

async function load(): Promise<ShoppingSnapshot> {
  const [lists, items, aisles, learned] = await Promise.all([listLive('lists'), listLive('items'), listLive('aisles'), listLive('learned')])
  return {
    loaded: true,
    lists: lists.sort(inOrder),
    items,
    aisles: aisles.sort(inOrder),
    learned: learned.sort((a, b) => a.name.localeCompare(b.name, 'de')),
  }
}

/** Everything that is not deleted, fresh after every change here or from another device. */
export function useShopping(): ShoppingSnapshot {
  const [data, setData] = useState<ShoppingSnapshot>(EMPTY)
  useEffect(() => {
    let alive = true
    let version = 0
    const refresh = () => {
      const mine = ++version
      void load().then((next) => {
        if (alive && mine === version) setData(next)
      })
    }
    void ensureStarters().then(refresh)
    window.addEventListener(CHANGED_EVENT, refresh)
    window.addEventListener(SYNCED_EVENT, refresh)
    return () => {
      alive = false
      window.removeEventListener(CHANGED_EVENT, refresh)
      window.removeEventListener(SYNCED_EVENT, refresh)
    }
  }, [])
  return data
}
