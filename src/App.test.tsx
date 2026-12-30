import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HashRouter } from 'react-router-dom'
import { beforeEach, expect, test, vi } from 'vitest'
import { AppRoutes } from './App'
import { clearAll } from './storage/db'

beforeEach(async () => {
  await clearAll()
  localStorage.clear()
  window.location.hash = ''
  // As in current browsers.
  window.scrollTo = vi.fn(() => Promise.resolve()) as never
})

const start = async () => {
  render(
    <HashRouter>
      <AppRoutes />
    </HashRouter>,
  )
  return screen.findByLabelText('Neuer Artikel')
}
const aisles = () => screen.queryAllByRole('region').map((r) => r.getAttribute('aria-label'))

test('write, check, tidy up', async () => {
  const user = userEvent.setup()
  const input = await start()
  await user.type(input, '2 l Milch, Äpfel{Enter}')
  await waitFor(() => expect(aisles()).toEqual(['Obst & Gemüse', 'Milch, Käse & Kühlregal']))
  await user.click(screen.getByRole('checkbox', { name: /Milch/ }))
  await waitFor(() => expect(aisles()).toEqual(['Obst & Gemüse', 'Im Wagen']))
  await user.click(screen.getByRole('button', { name: 'Aufräumen' }))
  await waitFor(() => expect(aisles()).toEqual(['Obst & Gemüse']))
})

test('an aisle chosen once also counts for the next time', async () => {
  const user = userEvent.setup()
  const input = await start()
  await user.type(input, 'Dings{Enter}')
  await user.click(await screen.findByRole('button', { name: 'Dings bearbeiten' }))
  await user.selectOptions(screen.getByLabelText('Abteilung'), 'Getränke')
  await user.click(screen.getByRole('button', { name: 'Speichern' }))
  await waitFor(() => expect(aisles()).toEqual(['Getränke']))
  await user.type(input, 'dings 3x{Enter}')
  await waitFor(() => expect(within(screen.getByRole('region', { name: 'Getränke' })).getAllByRole('checkbox')).toHaveLength(2))
})

test('every page opens, and a new list is opened right away', async () => {
  const user = userEvent.setup()
  await start()
  for (const [link, heading] of [['Abteilungen', 'Abteilungen'], ['Einstellungen', 'Einstellungen'], [/^Listen/, 'Listen']] as const) {
    await user.click(screen.getByRole('link', { name: link }))
    expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument()
  }
  await user.click(screen.getByRole('button', { name: 'Neue Liste' }))
  await user.type(screen.getByLabelText('Name'), 'Baumarkt{Enter}')
  expect(await screen.findByRole('heading', { level: 1, name: 'Baumarkt' })).toBeInTheDocument()
})
