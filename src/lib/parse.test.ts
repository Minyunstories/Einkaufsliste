import { expect, test } from 'vitest'
import { parseItem, parseItems } from './parse'

test.each([
  ['2 l Milch', 'Milch', '2 l'],
  ['1,5 l Cola', 'Cola', '1,5 l'],
  ['500g Mehl', 'Mehl', '500g'],
  ['Mehl 500 g', 'Mehl', '500 g'],
  ['6 Eier', 'Eier', '6'],
  ['3x Joghurt', 'Joghurt', '3x'],
  ['Joghurt x3', 'Joghurt', 'x3'],
  ['Milch (2 l)', 'Milch', '2 l'],
  ['2 Dosen Tomaten', 'Tomaten', '2 Dosen'],
  ['1/2 Brot', 'Brot', '1/2'],
  ['ein Bund Petersilie', 'Petersilie', 'ein Bund'],
  ['2-3 Zitronen', 'Zitronen', '2-3'],
  ['- brot', 'Brot', undefined],
  ['▢ 100 g Schmand', 'Schmand', '100 g'],
  ['Mehl Type 405', 'Mehl Type 405', undefined],
  ['1 Glas Honig', 'Honig', '1 Glas'],
  ['2 Limetten', 'Limetten', '2'],
  ['3 Gurken', 'Gurken', '3'],
  ['Glasreiniger', 'Glasreiniger', undefined],
  ['100% Orangensaft', '100% Orangensaft', undefined],
])('%s', (text, name, amount) => {
  expect(parseItem(text)).toEqual(amount ? { name, amount } : { name })
})

test('several at once, but not inside a decimal number', () => {
  expect(parseItems('Milch, 1,5 l Cola, 6 Eier\nBrot;, ').map((i) => [i.amount, i.name])).toEqual([
    [undefined, 'Milch'],
    ['1,5 l', 'Cola'],
    ['6', 'Eier'],
    [undefined, 'Brot'],
  ])
})
