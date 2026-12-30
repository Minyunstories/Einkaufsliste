import { expect, test } from 'vitest'
import type { Item } from '../model/types'
import { filesToRecords, recordsToFiles } from './files'

const item = (id: string, extra: Partial<Item> = {}): Item => ({ id, name: id, listId: 'einkauf', createdAt: '2026-12-02T10:00:00.000Z', order: 1, updatedAt: '2026-12-02T10:00:00.000Z', ...extra })

test('everything is written to files and read back the same', () => {
  const at = '2026-12-02T10:00:00.000Z'
  const all = {
    lists: [{ id: 'einkauf', name: 'Einkauf', color: '#fff', order: 1, updatedAt: at }],
    aisles: [{ id: 'obst', name: 'Obst', color: '#fff', order: 1, updatedAt: at }],
    learned: [{ id: 'tofu', name: 'Tofu', aisleId: 'obst', updatedAt: at }],
    items: [item('b'), item('a', { createdAt: '2027-01-05T08:00:00.000Z', amount: '2 l' })],
  }
  const files = recordsToFiles(all)
  expect([...files.keys()].sort()).toEqual(['einkauf/abteilungen.json', 'einkauf/artikel/2026-12.json', 'einkauf/artikel/2027-01.json', 'einkauf/gemerkt.json', 'einkauf/listen.json'])
  const { unreadable, ...back } = filesToRecords(files)
  expect(unreadable).toEqual([])
  expect(recordsToFiles(back)).toEqual(files)
})

test('broken records are skipped, tombstones are kept', () => {
  const text = JSON.stringify([item('ok'), { id: 'gone', createdAt: '2026-12-02T10:00:00.000Z', updatedAt: 'x', deleted: true }, { ...item('bad'), name: 3 }, { id: 'bad2' }])
  const read = filesToRecords(new Map([['einkauf/artikel/2026-12.json', text], ['einkauf/listen.json', '{']]))
  expect(read.items.map((i) => i.id)).toEqual(['ok', 'gone'])
  expect(read.unreadable).toEqual(['einkauf/listen.json'])
})
