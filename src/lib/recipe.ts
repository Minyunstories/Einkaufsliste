import { classify } from './classify'
import { parseItem, type ParsedItem } from './parse'
import { fold } from './words'

export interface Ingredient extends ParsedItem {
  /** Salt, pepper, a spoon of this or that: usually in the kitchen already. */
  pantry: boolean
}

const START = /^(zutaten|zutatenliste|einkaufsliste|ingredients)\b.{0,60}$/i
const END = /^(anleitung|zubereitung|so geht|so wird|arbeitsschritte|schritt\b|instructions|directions|method\b|nährwert|nutrition|utensilien|kochutensilien|küchengeräte|equipment|notizen|tipps?\b|kommentare|video\b).{0,50}$/i
const NOISE = /^((für\s+)?(ca\.\s*)?\d*\s*(portion(en)?|person(en)?|servings?)|(\d+\s?x\s*)+|display bleibt an|kochmodus|drucken|[-+]|für (den|die|das)\b[^\d]{0,40}|.{0,50}:)$/i
/** Longer lines are sentences, not ingredients. */
const LONGEST = 140

const PINCH = /(^|[\s\d½¼¾⅓⅔])(tl|el|msp|teelöffel|esslöffel|messerspitzen?|prisen?|spritzer|schuss|etwas)\b/i
const ALWAYS_THERE = new Set(['wasser', 'salz', 'pfeffer', 'meersalz', 'salz und pfeffer'])

function cleanLine(line: string): string {
  return line
    .replace(/^[\s▢☐☑□◻✓✔•·●*\-–—]+/, '')
    .replace(/\s+/g, ' ')
    .trim()
}

const hasAmount = (line: string) => /^(ca\.\s*|etwa\s+)?[\d½¼¾⅓⅔]/i.test(line)
const onlyAmount = (line: string) => hasAmount(line) && parseItem(`${line} Etwas`).name === 'Etwas' && line.length < 20

/** Some pages copy as a table: „200 g“ on one line, „Mehl“ on the next. */
function joinAmounts(lines: string[]): string[] {
  const result: string[] = []
  for (let i = 0; i < lines.length; i++) {
    if (onlyAmount(lines[i]) && lines[i + 1] && !hasAmount(lines[i + 1])) result.push(`${lines[i]} ${lines[++i]}`)
    else result.push(lines[i])
  }
  return result
}

/** The lines under „Zutaten“. A whole page may say that word often: the part with the most amounts counts. */
function ingredientLines(text: string): string[] {
  const lines = text.split(/\r?\n/).map(cleanLine).filter(Boolean)
  let best: string[] = []
  let bestCount = 0
  lines.forEach((line, start) => {
    if (!START.test(line)) return
    const rest = lines.slice(start + 1)
    const end = rest.findIndex((l) => END.test(l) || l.length > LONGEST)
    const part = joinAmounts((end < 0 ? rest : rest.slice(0, end)).filter((l) => !START.test(l) && !NOISE.test(l)))
    const count = part.filter(hasAmount).length
    if (count > bestCount) {
      best = part
      bestCount = count
    }
  })
  if (bestCount > 0) return best
  // No such heading: only the ingredients were copied, or it is a plain list.
  const plain = joinAmounts(lines.filter((l) => l.length <= LONGEST && !START.test(l) && !END.test(l) && !NOISE.test(l)))
  return lines.length > 40 || lines.some((l) => l.length > LONGEST) ? plain.filter(hasAmount) : plain
}

function readLine(line: string): Ingredient[] {
  let rest = line.replace(/^(ca\.|(circa|etwa)\s)\s*/i, '')
  let amount: string | undefined
  const some = /^(etwas|einige)\s+(.+)$/i.exec(rest)
  if (some) {
    amount = some[1].toLowerCase()
    rest = some[2]
  }
  const parsed = parseItem(rest)
  amount ??= parsed.amount
  const notes: string[] = []
  let name = parsed.name.replace(/\s*\(([^)]*)\)?/g, (_, inside: string) => {
    if (inside.trim()) notes.push(inside.trim())
    return ' '
  })
  // „Salz, Pfeffer“ are two things, „Gouda, gerieben“ is one with a remark.
  const parts = name.split(/,| und /).map((p) => p.trim()).filter(Boolean)
  const several = !amount && parts.length > 1 && parts.every((p) => classify(p))
  if (several) return parts.flatMap(readLine)
  const remark = /^(.+?)(?:\s+[-–—]\s+|,\s*)(.+)$/.exec(name.trim())
  if (remark) {
    name = remark[1]
    notes.unshift(remark[2].trim())
  }
  name = name.replace(/\s+/g, ' ').replace(/^[.,;\s]+|[.,;\s]+$/g, '')
  if (!name) return []
  name = name.charAt(0).toUpperCase() + name.slice(1)
  const pantry = PINCH.test(amount ?? '') || ALWAYS_THERE.has(fold(name)) || /\b(salz|pfeffer)$/i.test(name)
  return [{ name, ...(amount ? { amount } : {}), ...(notes.length > 0 ? { note: notes.join(', ') } : {}), pantry }]
}

/** The ingredients in a text copied from a recipe page: only that part, or the whole page. */
export function readRecipe(text: string): Ingredient[] {
  return ingredientLines(text).flatMap(readLine)
}

export function isOnlyLink(text: string): boolean {
  return /^https?:\/\/\S+$/i.test(text.trim())
}
