import type { StarterAisleId } from '../model/types'
import { PRODUCTS } from './products'
import { fold, forms, wordsOf } from './words'

type Aisle = StarterAisleId

/** Whole products, one or several words, spelled without spaces („pakchoi“). */
const WHOLE = new Map<string, Aisle>()
/** May also be the end of a longer word („apfelsaft“). */
const ENDINGS = new Map<string, Aisle>()

for (const [aisle, text] of Object.entries(PRODUCTS) as [Aisle, string][]) {
  for (const raw of text.split(',')) {
    const entry = raw.trim()
    const joined = wordsOf(entry).join('')
    if (!joined) continue
    WHOLE.set(joined, aisle)
    if (!/\s/.test(entry) && (joined.length > 3 || entry.startsWith('*'))) ENDINGS.set(joined, aisle)
  }
}

/** Often only the flavour or kind of something else: „Paprika Chips“, „Vanille Pudding“. */
const FLAVOURS = new Set<Aisle>(['obst', 'backen'])
const FROZEN = /^(tk|tiefkuhl.*|tiefgekuhlt.*|tiefgefroren.*|gefroren.*)$/
const CANNED = /\b(dosen?|konserven?)\b/
/** Everything after these only describes the product: „Käse für Pizza“. */
const DESCRIBING = new Set(['fur', 'mit', 'ohne', 'in', 'im', 'aus', 'zum', 'zur', 'von', 'vom', 'a', 'oder', 'und'])

function wholeWord(word: string): Aisle | undefined {
  for (const form of forms(word)) {
    const hit = WHOLE.get(form)
    if (hit) return hit
  }
  return undefined
}

/** The word as written first: only without a hit is a plural ending cut off („Kamillentee“ is no „Ente“). */
function byEnding(word: string): Aisle | undefined {
  for (const form of forms(word)) {
    // From the left, so the longest ending is found first.
    for (let start = 1; start <= form.length - 3; start++) {
      const hit = ENDINGS.get(form.slice(start))
      if (hit) return hit
    }
  }
  return undefined
}

/** One letter wrong, missing, too many or two swapped. */
function nearly(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  const restA = a.slice(i)
  const restB = b.slice(i)
  return (
    restA.slice(1) === restB.slice(1) ||
    restA.slice(1) === restB ||
    restA === restB.slice(1) ||
    (restA[0] === restB[1] && restA[1] === restB[0] && restA.slice(2) === restB.slice(2))
  )
}

function misspelled(word: string): Aisle | undefined {
  if (word.length < 6) return undefined
  for (const form of forms(word)) {
    if (form.length < 6) continue
    for (const [term, aisle] of WHOLE) if (term.length >= 6 && nearly(form, term)) return aisle
  }
  return undefined
}

function classifyWords(words: string[]): Aisle | undefined {
  // Three or two words that belong together, also when written apart by mistake („Apfel Mus“).
  for (const size of [3, 2]) {
    for (let start = 0; start + size <= words.length; start++) {
      const part = words.slice(start, start + size)
      const last = part.pop()!
      for (const first of [part.join(''), part.map((w) => forms(w).at(-1)!).join('')]) {
        const hit = wholeWord(first + last)
        if (hit) return hit
      }
    }
  }
  const hits = words.map((word) => wholeWord(word) ?? byEnding(word)).filter((hit) => hit !== undefined)
  return hits.find((hit) => !FLAVOURS.has(hit)) ?? hits[0]
}

/** The aisle a product most likely stands in, or undefined when the name says nothing. */
export function classify(name: string, amount = ''): Aisle | undefined {
  const words = wordsOf(name)
  if (words.some((word) => FROZEN.test(word))) return 'tiefkuehl'
  const cut = words.findIndex((word, index) => index > 0 && DESCRIBING.has(word))
  const head = cut < 0 ? words : words.slice(0, cut)
  const aisle = classifyWords(words) === classifyWords(head) ? classifyWords(head) : (classifyWords(head) ?? classifyWords(words))
  if (aisle === 'obst' && CANNED.test(fold(`${name} ${amount}`))) return 'vorrat'
  if (aisle) return aisle
  for (const word of words) {
    const hit = misspelled(word)
    if (hit) return hit
  }
  return undefined
}
