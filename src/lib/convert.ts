/** Rough metric sizes for American amounts: good enough to pick the right package. */
const GRAMS_PER_CUP: [RegExp, number][] = [
  [/\b(powdered|icing|confectioners'?) sugar\b/i, 120],
  [/\bsugar\b/i, 200],
  [/\bcocoa\b/i, 90],
  [/\b(flour|cornstarch|starch)\b/i, 125],
  [/\boats?|oatmeal\b/i, 90],
  [/\brice\b/i, 190],
  [/\b(peanut|almond) butter\b/i, 250],
  [/\bbuttermilk\b/i, 0],
  [/\bbutter\b/i, 225],
  [/\b(cream|cottage) cheese\b/i, 230],
  [/\b(cheese|cheddar|mozzarella|parmesan)\b/i, 110],
  [/\bchocolate (chips?|chunks?)\b/i, 170],
  [/\b(nuts?|walnuts?|pecans?|almonds?|cashews?|peanuts?)\b/i, 120],
  [/\b(breadcrumbs?|panko)\b/i, 100],
  [/\braisins?\b/i, 150],
]

const VULGAR: Record<string, number> = { '½': 1 / 2, '¼': 1 / 4, '¾': 3 / 4, '⅓': 1 / 3, '⅔': 2 / 3 }
const COUNT: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4 }

/** „1 1/2“, „1½“, „0.5“, „one“. */
export function numberOf(text: string): number {
  let sum = 0
  for (const part of text.trim().toLowerCase().replace(/([½¼¾⅓⅔])/g, ' $1').split(/\s+/)) {
    const [top, bottom] = part.split('/')
    sum += VULGAR[part] ?? COUNT[part] ?? (bottom ? Number(top) / Number(bottom) : Number(part.replace(',', '.')))
  }
  return sum
}

function round(value: number): number {
  const step = value >= 100 ? 10 : 5
  return Math.max(step, Math.round(value / step) * step)
}

function format(values: number[], unit: 'g' | 'ml'): string {
  const large = values.every((v) => v >= 1000)
  const shown = values.map((v) => (large ? String(Math.round(v / 100) / 10).replace('.', ',') : String(round(v))))
  return `≈ ${[...new Set(shown)].join('–')} ${large ? (unit === 'g' ? 'kg' : 'l') : unit}`
}

const AMOUNT = /^(.+?)[\s-]*(cups?|fl\.?\s?oz|oz|ounces?|lbs?|pounds?|pints?|pt|quarts?|qt|sticks?)\.?$/i

/** „2 cups“ of flour → „≈ 250 g“. Undefined for everything that needs no conversion. */
export function toMetric(amount: string, name: string): string | undefined {
  const match = AMOUNT.exec(amount.trim())
  if (!match) return undefined
  const values = match[1].split(/\s*[-–]\s*|\s+to\s+/i).map(numberOf)
  if (values.some((v) => !Number.isFinite(v) || v <= 0)) return undefined
  const unit = match[2].toLowerCase()
  const times = (factor: number, to: 'g' | 'ml') => format(values.map((v) => v * factor), to)
  if (unit.startsWith('cup')) {
    const grams = GRAMS_PER_CUP.find(([pattern]) => pattern.test(name))?.[1]
    return grams ? times(grams, 'g') : times(240, 'ml')
  }
  if (unit.startsWith('fl')) return times(29.6, 'ml')
  if (unit.startsWith('o')) return times(28.35, 'g')
  if (unit.startsWith('l') || unit.startsWith('po')) return times(453.6, 'g')
  if (unit.startsWith('p')) return times(473, 'ml')
  if (unit.startsWith('q')) return times(946, 'ml')
  return /\bbutter\b/i.test(name) ? times(113, 'g') : undefined
}
