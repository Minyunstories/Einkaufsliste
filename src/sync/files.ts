import type { Aisle, Base, Item, Learned, ShoppingList } from '../model/types'

export interface AllRecords {
  lists: ShoppingList[]
  items: Item[]
  aisles: Aisle[]
  learned: Learned[]
}

export type StoreName = keyof AllRecords
export const RECORD_STORES: StoreName[] = ['lists', 'items', 'aisles', 'learned']

export const MARKER_PATH = 'einkauf/.einkaufsliste.json'
const SINGLE_FILES = {
  lists: 'einkauf/listen.json',
  aisles: 'einkauf/abteilungen.json',
  learned: 'einkauf/gemerkt.json',
} as const

function storeOf(path: string): StoreName | null {
  for (const [store, file] of Object.entries(SINGLE_FILES)) if (path === file) return store as StoreName
  if (/^einkauf\/artikel\/\d{4}-\d{2}\.json$/.test(path)) return 'items'
  return null
}
/** Files the app manages. Everything else in the repository is left alone. */
export function classifyPath(path: string): boolean {
  return storeOf(path) !== null
}

/** JSON with sorted keys: the same record always gives the same text. */
export function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(',')}]`
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).filter(([, v]) => v !== undefined)
    entries.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stableJson(v)}`).join(',')}}`
  }
  return JSON.stringify(value)
}

/** The newer record wins. On equal time the larger text wins, so every device decides alike. */
export function mergeRecord<T extends Base>(mine: T | undefined, theirs: T): T
export function mergeRecord<T extends Base>(mine: T, theirs: T | undefined): T
export function mergeRecord<T extends Base>(mine: T | undefined, theirs: T | undefined): T {
  if (!mine) return theirs!
  if (!theirs) return mine
  if (mine.updatedAt !== theirs.updatedAt) return mine.updatedAt > theirs.updatedAt ? mine : theirs
  return stableJson(mine) >= stableJson(theirs) ? mine : theirs
}

function byId(a: Base, b: Base): number {
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0
}

function listFile(records: Base[]): string {
  if (records.length === 0) return '[]\n'
  return `[\n${records.map((r) => `  ${stableJson(r)}`).join(',\n')}\n]\n`
}

/** Items are stored by the month they were made in, so a file never grows without end. */
function monthOfItem(item: Item): string {
  return /^\d{4}-\d{2}/.test(item.createdAt ?? '') ? item.createdAt.slice(0, 7) : '0000-00'
}

export function recordsToFiles(all: AllRecords): Map<string, string> {
  const files = new Map<string, string>()
  for (const [store, path] of Object.entries(SINGLE_FILES)) {
    const records: Base[] = all[store as keyof typeof SINGLE_FILES]
    if (records.length > 0) files.set(path, listFile([...records].sort(byId)))
  }
  const months = new Map<string, Item[]>()
  for (const item of all.items) {
    const month = monthOfItem(item)
    const list = months.get(month)
    if (list) list.push(item)
    else months.set(month, [item])
  }
  for (const [month, records] of months) files.set(`einkauf/artikel/${month}.json`, listFile(records.sort(byId)))
  return files
}

function isRecord(value: unknown): value is Base {
  const r = value as Base | null
  return !!r && typeof r === 'object' && typeof r.id === 'string' && r.id !== '' && typeof r.updatedAt === 'string'
}

function isValid(store: StoreName, r: Base): boolean {
  const x = r as unknown as Record<string, unknown>
  // Items need their date even when deleted: it decides the file they are kept in.
  if (store === 'items' && typeof x.createdAt !== 'string') return false
  if (r.deleted) return true
  if (typeof x.name !== 'string') return false
  if (store === 'items') return typeof x.listId === 'string'
  if (store === 'learned') return typeof x.aisleId === 'string'
  return true
}

export function filesToRecords(files: Map<string, string>): AllRecords & { unreadable: string[] } {
  const result: AllRecords & { unreadable: string[] } = { lists: [], items: [], aisles: [], learned: [], unreadable: [] }
  for (const [path, text] of files) {
    const store = storeOf(path)
    if (!store) continue
    let parsed: unknown
    try {
      parsed = JSON.parse(text)
    } catch {
      result.unreadable.push(path)
      continue
    }
    if (!Array.isArray(parsed)) {
      result.unreadable.push(path)
      continue
    }
    for (const item of parsed) {
      if (!isRecord(item) || !isValid(store, item)) continue
      ;(result[store] as Base[]).push(item)
    }
  }
  return result
}
