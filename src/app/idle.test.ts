import { expect, test } from 'vitest'
import { isIdle } from './idle'

const page = (html: string) => {
  const root = document.createElement('div')
  root.innerHTML = html
  return root
}

test('an update waits while something is written or a window is open', () => {
  const root = page('<input type="text" />')
  expect(isIdle(root)).toBe(true)
  root.querySelector('input')!.value = 'Mil'
  expect(isIdle(root)).toBe(false)
  expect(isIdle(page('<div role="dialog"></div>'))).toBe(false)
})
