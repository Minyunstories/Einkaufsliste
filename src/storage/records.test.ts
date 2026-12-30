import { beforeEach, expect, test } from 'vitest'
import { parseItems } from '../lib/parse'
import { groupByAisle, inCart } from '../model/views'
import { createFakeGitHub } from '../sync/fakeGitHub'
import { runSync } from '../sync/engine'
import { clearAll, listAll, listLive } from './db'
import { addAisle, addItems, cleanUp, deleteAisle, deleteList, ensureStarters, forget, learnAisle, renameAisle, reorder, setDone } from './records'

beforeEach(async () => {
  await clearAll()
  await ensureStarters()
})

const aisles = async () => (await listLive('aisles')).sort((a, b) => a.order - b.order)
const groups = async () =>
  groupByAisle(await listLive('items'), await aisles(), await listLive('learned')).map((g) => `${g.aisle.name}: ${g.items.map((i) => i.name).join(', ')}`)
const add = async (text: string) => addItems('einkauf', parseItems(text), await listLive('items'))

test('the list follows the way through the shop, not the order of writing', async () => {
  await add('Milch, Äpfel, Klopapier, Brot, Bananen, Butter')
  expect(await groups()).toEqual(['Obst & Gemüse: Äpfel, Bananen', 'Brot & Backwaren: Brot', 'Milch, Käse & Kühlregal: Milch, Butter', 'Drogerie & Hygiene: Klopapier'])
  await reorder('aisles', (await aisles()).reverse())
  expect((await groups()).map((g) => g.split(':')[0])).toEqual(['Drogerie & Hygiene', 'Milch, Käse & Kühlregal', 'Brot & Backwaren', 'Obst & Gemüse'])
})

test('a chosen aisle is remembered for the product, until it is forgotten', async () => {
  await add('Tofu')
  expect(await groups()).toEqual(['Milch, Käse & Kühlregal: Tofu'])
  await learnAisle('Tofu', 'obst')
  expect(await groups()).toEqual(['Obst & Gemüse: Tofu'])
  await forget((await listLive('learned'))[0])
  expect(await groups()).toEqual(['Milch, Käse & Kühlregal: Tofu'])
  await learnAisle('Tofu', 'obst')
  expect(await groups()).toEqual(['Obst & Gemüse: Tofu'])
})

test('the same thing is not added twice, unless the first is already in the cart', async () => {
  await add('Milch, Milch')
  expect(await add('milch')).toHaveLength(0)
  expect(await add('2 l Milch')).toHaveLength(1)
  for (const item of await listLive('items')) await setDone(item, true)
  expect(await add('Milch')).toHaveLength(1)
})

test('Aufräumen removes only what is in the cart', async () => {
  const [milk] = await add('Milch, Brot')
  await setDone(milk, true)
  expect(inCart(await listLive('items')).map((i) => i.name)).toEqual(['Milch'])
  await cleanUp(await listLive('items'))
  expect((await listLive('items')).map((i) => i.name)).toEqual(['Brot'])
  expect((await listAll('items')).find((i) => i.deleted)!.name).toBeUndefined()
})

test('own aisles stand before Sonstiges; what stood in a deleted one moves there', async () => {
  await addAisle('Asiatisch', await aisles())
  expect((await aisles()).slice(-2).map((a) => a.name)).toEqual(['Asiatisch', 'Sonstiges'])
  await add('Brot')
  await deleteAisle((await aisles()).find((a) => a.id === 'brot')!)
  expect(await groups()).toEqual(['Sonstiges: Brot'])
  await deleteAisle((await aisles()).at(-1)!)
  expect((await aisles()).at(-1)!.name).toBe('Sonstiges')
})

test('deleting a list deletes what is on it, and it does not come back', async () => {
  await add('Milch')
  await deleteList((await listLive('lists'))[0], await listLive('items'))
  await ensureStarters()
  expect(await listLive('lists')).toEqual([])
  expect(await listLive('items')).toEqual([])
})

test('a second device started later takes over the sorted aisles instead of resetting them', async () => {
  const repo = createFakeGitHub()
  await reorder('aisles', (await aisles()).reverse())
  await renameAisle((await aisles()).find((a) => a.id === 'obst')!, 'Gemüsestand')
  await runSync(repo)
  const first = await aisles()
  await clearAll()
  await ensureStarters()
  await runSync(repo)
  expect(await aisles()).toEqual(first)
})
