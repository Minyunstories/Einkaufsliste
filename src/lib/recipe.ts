import { classify } from './classify'
import { numberOf, toMetric } from './convert'
import { parseItem, type ParsedItem } from './parse'

export interface Ingredient extends ParsedItem {
  /** Salt, pepper, a spoon of this or that: usually in the kitchen already. */
  pantry: boolean
}

const START = /^(zutaten|zutatenliste|einkaufsliste|ingredients)\b.{0,60}$/i
const END = /^(anleitung|zubereitung|so geht|so wird|arbeitsschritte|schritt\b|instructions|directions|method\b|preparation|steps\b|how to|notes\b|nährwert|nutrition|utensilien|kochutensilien|küchengeräte|equipment|notizen|tipps?\b|kommentare|video\b).{0,50}$/i
const NOISE = /^((für\s+)?(ca\.\s*)?\d*\s*(portion(en)?|person(en)?|servings?)|(\d+\s?x\s*)+|display bleibt an|kochmodus|drucken|us customary.*|metric|cups|cook mode.*|(keep|prevent)\b.*\bscreen\b.*|servings?:.*|scale|for the \D{0,40}|[-+]|für (den|die|das)\b[^\d]{0,40}|.{0,50}:)$/i
/** The parts of a recipe, as headings between the ingredients. */
const PART = /^((the )?(cake|frosting|filling|dough|topping|sauce|marinade|glaze|crust|batter|dressing|garnish|to serve)|teig|belag|füllung|guss|glasur|soße|streusel|dekoration|außerdem|zum servieren)$/i
/** On a line of its own, it still belongs to the ingredient before. */
const CONTINUED = /^(\(|(plus|torn|sliced|chopped|cut|diced|minced|grated|peeled|drained|beaten|melted|softened|finely|roughly|optional)\b)/
/** Longer lines are sentences, not ingredients. */
const LONGEST = 140

const PINCH = /(^|[\s\d½¼¾⅓⅔])(tl|el|msp|teelöffel|esslöffel|messerspitzen?|prisen?|spritzer|schuss|etwas|tsps?|tbsps?|teaspoons?|tablespoons?|pinch(es)?|dash(es)?|some)\b/i
const ALWAYS_THERE = /^(((warm|hot|cold|cool|boiling|lukewarm|ice|tap|kaltes|warmes|heißes|lauwarmes|kochendes) )?(water|wasser)|pepper|.*(salz|pfeffer|\bsalt|(black|white) pepper))$/i
/** Said after the product, not part of its name. */
const AFTERTHOUGHT = /^(.+?)\s+((?:to taste|as needed|or more|or to taste|at room temperature|for (?:serving|garnish|frying|dusting|brushing|sprinkling|greasing|the pan)|nach (?:geschmack|belieben)|zum \S+)\b.*)$/i
const PACK = 'cans?|tins?|jars?|packages?|packets?|pkgs?|bags?|box(?:es)?|bottles?'
/** „1 (14 oz) can tomatoes“, „1 14-oz can tomatoes“: the size goes to the remark. */
const SIZED_PACK = new RegExp(String.raw`^(\d+)\s+(?:\(([^)]+)\)|(\d[\d.]*[\s-]?(?:oz|ounces?|g|ml)\.?))\s*(${PACK})\b\s*(.+)$`, 'i')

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
    if (result.length > 0 && CONTINUED.test(lines[i]) && !classify(lines[i].replace(/^\(.*/, ''))) result.push(`${result.pop()}, ${lines[i]}`)
    else if (onlyAmount(lines[i]) && lines[i + 1] && !hasAmount(lines[i + 1])) result.push(`${lines[i]} ${lines[++i]}`)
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
    const end = rest.findIndex((l, index) => (END.test(l) && index > 0) || l.length > LONGEST)
    const part = joinAmounts((end < 0 ? rest : rest.slice(0, end)).filter((l) => !START.test(l) && !END.test(l) && !NOISE.test(l) && !PART.test(l) && (hasAmount(l) || l.length <= 60)))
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

/** Some pages give two amounts: „600 g / 1.2 lb steak“. The first one is enough. */
const SECOND_AMOUNT = /^\/\s*[\d½¼¾⅓⅔][\d\s.,/½¼¾⅓⅔–-]*(?:fl\.?\s?oz|cups?|tbsps?|tsps?|oz|ounces?|lbs?|pounds?|sticks?|kg|g|ml|l)\b\.?\s*/i

function readLine(line: string): Ingredient[] {
  const sized = SIZED_PACK.exec(line)
  let rest = (sized ? `${sized[1]} ${sized[4]} ${sized[5]} (${sized[2] ?? sized[3]})` : line).replace(/^(ca\.|(circa|etwa)\s)\s*/i, '')
  let amount: string | undefined
  const some = /^(etwas|einige|some|a few)\s+(.+)$/i.exec(rest)
  if (some) {
    amount = some[1].toLowerCase()
    rest = some[2]
  }
  const parsed = parseItem(rest)
  amount ??= parsed.amount
  const main = parsed.name.replace(SECOND_AMOUNT, '')
  const notes: string[] = []
  let name = main.replace(/\s*\(([^)]*)\)?/g, (_, inside: string) => {
    if (inside.trim() && !/^notes? ?\d*$/i.test(inside.trim())) notes.push(inside.trim())
    return ' '
  })
  const after = AFTERTHOUGHT.exec(name.trim())
  if (after) {
    name = after[1]
    notes.unshift(after[2])
  }
  // „Salz, Pfeffer“ are two things, „Gouda, gerieben“ is one with a remark.
  const parts = name.split(/,| und | and | & /i).map((p) => p.trim()).filter(Boolean)
  const several = !amount && parts.length > 1 && parts.every((p) => classify(p))
  if (several) return parts.flatMap(readLine)
  const remark = /^(.+?)(?:\s+[-–—]\s+|,\s*)(.+)$/.exec(name.trim())
  if (remark) {
    name = remark[1]
    notes.unshift(remark[2].trim())
  }
  name = name.replace(/\s+/g, ' ').replace(/^[.,;\s]+|[.,;*\s]+$/g, '')
  if (!name) return []
  name = name.charAt(0).toUpperCase() + name.slice(1)
  // Five spoons and more are no pinch.
  const pantry = (PINCH.test(amount ?? '') && !(numberOf((amount ?? '').replace(/\s?[a-zäöü.]+$/i, '')) >= 5)) || ALWAYS_THERE.test(name)
  // American measures say little in a German shop. A size already given in grams is better than an estimate.
  const metric = (text: string) => (notes.some((n) => /\d\s?(g|kg|ml|l|grams?)\b/i.test(n)) || pantry ? undefined : toMetric(text, name))
  const extra = amount && metric(amount)
  const remarks = notes.map((n) => [n, metric(n)].filter(Boolean).join(' '))
  return [{ name, ...(amount ? { amount: extra ? `${amount} ${extra}` : amount } : {}), ...(remarks.length > 0 ? { note: remarks.join(', ') } : {}), pantry }]
}

/** The ingredients in a text copied from a recipe page: only that part, or the whole page. */
export function readRecipe(text: string): Ingredient[] {
  return ingredientLines(text).flatMap(readLine)
}

export function isOnlyLink(text: string): boolean {
  return /^https?:\/\/\S+$/i.test(text.trim())
}
