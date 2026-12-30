import { expect, test } from 'vitest'
import { STARTER_AISLES } from '../model/types'
import { classify } from './classify'
import { PRODUCTS } from './products'
import { productKey, wordsOf } from './words'

const EXPECTED: Record<string, string> = {
  obst: 'Äpfel, Aepfel, Bananen, Tomaten, Cocktailtomaten, Bio Zitronen, rote Paprika, Zwiebeln, Knoblauch, Kartoffeln, Süßkartoffeln, Möhren, Salat, Eisbergsalat, Weintrauben, Champignons, frische Kräuter, Zuchini, Brokoli, Gurken, Rote Bete, grüne Bohnen, Pilze, Avocados, Pak Choi',
  brot: 'Brot, Vollkornbrot, Brötchen, Toast, Körnerbrötchen, Croissants, Wraps, Käsekuchen, Brot für Suppe',
  fruehstueck: 'Müsli, Haferflocken, Erdbeermarmelade, Honig, Kaffee, Kamillentee, Tee, Erdnussbutter, Apfel Mus, Kakao, Erdbeer Marmelade, Tee Pfefferminz',
  vorrat: 'Nudeln, Spaghetti, Reis, Basmatireis, passierte Tomaten, Tomatenmark, Tomatensoße, Tomaten Soße, Kokosmilch, Gemüsebrühe, Mais, Kichererbsen, Pesto, Ketchup, Thunfisch, Linsen, Tomaten aus der Dose, Kidneybohnen, Milchreis',
  backen: 'Mehl, Mehl Type 405, Zucker, Backpulver, Olivenöl, Öl, Salz, Pfeffer, Zimt, Paprikapulver, Paprika Pulver, Essig, Muskatnuss, gemahlene Mandeln, Vanillezucker',
  fleisch: 'Hackfleisch, Hähnchenbrust, Salami, Schinken, Würstchen, Lachs, Rinderhack, Putenschnitzel, Speck',
  kuehlregal: 'Milch, Eier, 10 Eier, Butter, Joghurt, Joghurt Erdbeere, Naturjoghurt, Käse, Käse für Pizza, Gouda, Quark, Sahne, Hafermilch, Frischkäse, Tofu, Mozzarella, Kartoffelsalat, Bio-Eier, vegane Wurst',
  snacks: 'Schokolade, Kartoffelchips, Chips Paprika, Paprika Chips, Kekse, Butter Kekse, Gummibärchen, Nüsse, Erdnüsse, Salzstangen, Eiskonfekt Schokolade',
  getraenke: 'Wasser, Mineralwasser, Apfelsaft, Apfel Saft, Orangensaft, Cola, Cola Dose, Bier, Rotwein, Apfelschorle, Eistee, Limo',
  drogerie: 'Shampoo, Shampoo Apfel, Zahnpasta, Klopapier, Toilettenpapier, Duschgel, Taschentücher, Deo, Sonnencreme',
  haushalt: 'Spülmittel, Waschmittel, Müllbeutel, Küchenrolle, Alufolie, Batterien, Spülmaschinentabs, Schwämme, Backofenreiniger',
  tier: 'Katzenfutter, Katzenfutter Huhn, Katzenstreu, Hundefutter',
  tiefkuehl: 'TK Erbsen, gefrorene Himbeeren, Tiefkühlpizza, Pizza, Eis, Vanilleeis, Vanille Eis, Pommes, Fischstäbchen, TK-Spinat',
}

test.each(Object.entries(EXPECTED))('%s', (aisle, text) => {
  const wrong = text
    .split(', ')
    .map((name) => `${name} → ${classify(name) ?? 'sonstiges'}`)
    .filter((line) => !line.endsWith(`→ ${aisle}`))
  expect(wrong).toEqual([])
})

test('small typing mistakes still find the aisle', () => {
  expect(classify('Kartofeln')).toBe('obst')
  expect(classify('Schokolde')).toBe('snacks')
})

test('unknown things are not guessed', () => {
  for (const name of ['Geburtstagskarte', 'Dings', 'Schraubenzieher', '???']) expect(classify(name)).toBeUndefined()
})

test('tins move fresh vegetables to the tinned food', () => {
  expect(classify('Tomaten', '2 Dosen')).toBe('vorrat')
  expect(classify('Tomaten', '500 g')).toBe('obst')
})

test('no product stands in two aisles', () => {
  const seen = new Map<string, string>()
  const twice: string[] = []
  for (const [aisle, text] of Object.entries(PRODUCTS)) {
    for (const entry of text.split(',')) {
      const key = wordsOf(entry).join('')
      const before = seen.get(key)
      if (before && before !== aisle) twice.push(`${key}: ${before}, ${aisle}`)
      seen.set(key, aisle)
    }
  }
  expect(twice).toEqual([])
  expect(Object.keys(PRODUCTS).every((id) => STARTER_AISLES.some((a) => a.id === id))).toBe(true)
})

test('one key for singular and plural', () => {
  for (const [a, b] of [['Tomate', 'Tomaten'], ['Apfel', 'Äpfel'], ['Ei', 'Eier'], ['Keks', 'Kekse'], ['Zwiebel', 'Zwiebeln']]) expect(productKey(a)).toBe(productKey(b))
  expect(productKey('Eis')).not.toBe(productKey('Ei'))
})
