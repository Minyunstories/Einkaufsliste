import { expect, test } from 'vitest'
import { isOnlyLink, readRecipe } from './recipe'

const show = (text: string) => readRecipe(text).map((i) => `${i.pantry ? '(' : ''}${[i.amount, i.name].filter(Boolean).join(' | ')}${i.note ? ` # ${i.note}` : ''}${i.pantry ? ')' : ''}`)

/** As the browser copies it from a page with the common WordPress recipe plugin. */
const PART = `ZUTATEN
▢1 Blätterteig aus dem Kühlregal - ca. 24 × 40 cm, 280 g
▢100 g Schmand - alternativ Crème Fraîche
▢100 g Gouda, gerieben - z. B. mild
▢1 EL Tomatenmark
▢1/2 TL Oregano
▢1 Msp. schwarzen Pfeffer
▢1 Ei`
const READ = [
  '1 | Blätterteig aus dem Kühlregal # ca. 24 × 40 cm, 280 g',
  '100 g | Schmand # alternativ Crème Fraîche',
  '100 g | Gouda # gerieben - z. B. mild',
  '(1 EL | Tomatenmark)',
  '(1/2 TL | Oregano)',
  '(1 Msp. | Schwarzen Pfeffer)',
  '1 | Ei',
]

test('only the ingredients copied', () => {
  expect(show(PART)).toEqual(READ)
  expect(show(PART.replace('ZUTATEN\n', ''))).toEqual(READ)
})

test('boxes with a space, missing on the first line, and Windows line ends', () => {
  const copied = PART.replace('ZUTATEN\n▢', '').replace(/▢/g, '▢ ').replace(/\n/g, '\r\n')
  expect(show(copied)).toEqual(READ)
})

test('the whole page copied: menus, prose and steps are left out', () => {
  const page = `Startseite
Zubereitung
Zutaten für Pizzaschnecken
Für den Teig brauchst du nicht viel, und das meiste davon hast du bestimmt schon zu Hause. Der Rest ist im Supermarkt schnell gefunden, versprochen, also los.
ZUBEREITUNG
15 Minuten
PORTIONEN
4 Personen
${PART}
ANLEITUNG
200 °C Umluft vorheizen.
3 Kommentare`
  expect(show(page)).toEqual(READ)
})

test('several parts, tables and vague amounts', () => {
  expect(
    show(`Zutaten für 4 Portionen
Für den Teig:
250 g\tMehl (Type 405)
1 ½ Pck.
Trockenhefe
ca. 150 ml Wasser
Zutaten für den Belag
1 Dose (400 g) Tomaten
2 Zweige Rosmarin
etwas Olivenöl
eine Prise Zucker
Salz, Pfeffer
Salz und Pfeffer
Petersilie, gehackt
Zubereitung
Alles mischen.`),
  ).toEqual(['250 g | Mehl # Type 405', '1 ½ Pck. | Trockenhefe', '(150 ml | Wasser)', '1 Dose | Tomaten # 400 g', '2 Zweige | Rosmarin', '(etwas | Olivenöl)', '(eine Prise | Zucker)', '(Salz)', '(Pfeffer)', '(Salz)', '(Pfeffer)', 'Petersilie # gehackt'])
})

test('a plain list works too, a link does not', () => {
  expect(show('Milch\n6 Eier\nBrot')).toEqual(['Milch', '6 | Eier', 'Brot'])
  expect(isOnlyLink('https://example.com/rezept/')).toBe(true)
})
