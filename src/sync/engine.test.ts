import { beforeEach, expect, test } from 'vitest'
import { clearAll, getRecord, listLive, readEverything } from '../storage/db'
import { addItems, updateItem } from '../storage/records'
import { runSync } from './engine'
import { createFakeGitHub } from './fakeGitHub'
import { MARKER_PATH, recordsToFiles, type AllRecords } from './files'

/**
 * Two devices share one fake-indexeddb. A device is simulated by swapping its whole database
 * content in and out around each step.
 */
const devices = new Map<string, { records: AllRecords; base: unknown }>()
let current: string | null = null

async function on(name: string) {
  if (current) devices.set(current, { records: await readEverything(), base: await baseOf() })
  await clearAll()
  const saved = devices.get(name)
  if (saved) {
    const { mergeIncoming, db } = await import('../storage/db')
    await mergeIncoming(saved.records)
    if (saved.base) await (await db()).put('syncState', saved.base as never)
  }
  current = name
}
async function baseOf() {
  const { db } = await import('../storage/db')
  return (await (await db()).getAll('syncState'))[0]
}

beforeEach(async () => {
  devices.clear()
  current = null
  await clearAll()
})


const titles = async () => (await listLive('items')).map((i) => i.name).sort()
const createItem = async (name: string) => (await addItems('einkauf', [{ name }], []))[0]

test('an empty repository is set up and receives everything', async () => {
  const repo = createFakeGitHub()
  await on('A')
  await createItem('Müll raus')
  const result = await runSync(repo)
  expect(result.pushed).toBeGreaterThan(0)
  const files = [...(await repo.files()).keys()]
  expect(files).toHaveLength(1)
  expect(files[0]).toMatch(/^einkauf\/artikel\/\d{4}-\d{2}\.json$/)
  expect((await repo.getTree((await repo.getHead())!.tree)).has(MARKER_PATH)).toBe(true)
  const commits = repo.commits
  await runSync(repo)
  expect(repo.commits).toBe(commits)
})

test('another device receives the items, and changes on both sides survive', async () => {
  const repo = createFakeGitHub()
  await on('A')
  await createItem('Eins')
  await runSync(repo)
  await on('B')
  await runSync(repo)
  expect(await titles()).toEqual(['Eins'])
  await createItem('Von B')
  await on('A')
  await createItem('Von A')
  await runSync(repo)
  await on('B')
  await runSync(repo)
  await on('A')
  await runSync(repo)
  for (const device of ['A', 'B']) {
    await on(device)
    expect(await titles()).toEqual(['Eins', 'Von A', 'Von B'])
  }
  expect(recordsToFiles(devices.get('A')!.records)).toEqual(await repo.files())
})

test('the same item changed on both devices: the later change wins everywhere', async () => {
  const repo = createFakeGitHub()
  await on('A')
  const item = await createItem('Alt')
  await runSync(repo)
  await on('B')
  await runSync(repo)
  await updateItem((await getRecord('items', item.id))!, { name: 'Von B (früher)' })
  await on('A')
  await new Promise((resolve) => setTimeout(resolve, 5))
  await updateItem((await getRecord('items', item.id))!, { name: 'Von A (später)' })
  await on('B')
  await runSync(repo)
  await on('A')
  await runSync(repo)
  await on('B')
  await runSync(repo)
  for (const device of ['A', 'B']) {
    await on(device)
    expect((await getRecord('items', item.id))!.name).toBe('Von A (später)')
  }
})

test('a change made while the run is fetching is kept and sent next time', async () => {
  const repo = createFakeGitHub()
  await on('A')
  await createItem('Start')
  await runSync(repo)
  await on('B')
  await runSync(repo)
  await createItem('Von B')
  await runSync(repo)
  await on('A')
  const original = repo.getBlob.bind(repo)
  let typed = false
  repo.getBlob = async (sha) => {
    if (!typed) {
      typed = true
      await createItem('Während des Laufs')
    }
    return original(sha)
  }
  await runSync(repo)
  repo.getBlob = original
  await runSync(repo)
  expect(await titles()).toEqual(['Start', 'Von B', 'Während des Laufs'])
  expect([...(await repo.files()).values()].join('')).toContain('Während des Laufs')
})

test('another device pushing in between makes the run look again', async () => {
  const repo = createFakeGitHub()
  await on('A')
  await createItem('Eins')
  await runSync(repo)
  const realCommit = repo.commit.bind(repo)
  let first = true
  repo.commit = async (input) => {
    if (first) {
      first = false
      const head = (await repo.getHead())!
      await realCommit({ parent: head.commit, baseTree: head.tree, write: new Map(), inline: new Map([['notes.txt', 'x']]), remove: [], message: 'other' })
    }
    return realCommit(input)
  }
  await createItem('Zwei')
  await runSync(repo)
  expect([...(await repo.files()).values()].join('')).toContain('Zwei')
})

test('unreadable files in the repository are left alone', async () => {
  const repo = createFakeGitHub()
  await on('A')
  await createItem('Eins')
  await runSync(repo)
  const head = (await repo.getHead())!
  await repo.commit({ parent: head.commit, baseTree: head.tree, write: new Map(), inline: new Map([['einkauf/abteilungen.json', 'kaputt']]), remove: [], message: 'hand' })
  await runSync(repo)
  expect((await repo.files()).get('einkauf/abteilungen.json')).toBe('kaputt')
})
