export interface ParsedItem {
  name: string
  amount?: string
  note?: string
}

const NUMBER = String.raw`(?:\d+\s?[½¼¾⅓⅔]|\d+\s\d\/\d|\d+(?:[.,/]\d+)?(?:(?:\s?[-–]\s?|\s(?:to|bis)\s)\d+(?:[.,/]\d+)?)?|[½¼¾⅓⅔])`
const UNIT = String.raw`(?:fl\.?\s?oz|cups?|tbsps?|tablespoons?|tsps?|teaspoons?|oz|ounces?|lbs?|pounds?|pints?|pt|quarts?|qt|cloves?|cans?|tins?|jars?|pinch(?:es)?|dash(?:es)?|sticks?|slices?|bunch(?:es)?|heads?|packages?|packets?|pkgs?|bottles?|box(?:es)?|bags?|sprigs?|stalks?|handfuls?|grams?|kilograms?|millilit(?:er|re)s?|lit(?:er|re)s?|kg|kilo|gramm|gr|g|mg|liter|ml|cl|l|stücke?|stk|st|packungen|packung|päckchen|packs?|pckg?|pkg|pakete?|dosen?|gläser|glas|flaschen?|fl|beutel|bund|becher|kästen|kasten|kisten?|tüten?|rollen?|netze?|tafeln?|scheiben?|köpfe|kopf|zehen?|tuben?|kartons?|säcke|sack|schalen?|stangen?|würfel|zweige?|stiele?|blätter|blatt|handvoll|prisen?|msp|messerspitzen?|spritzer|schuss|esslöffel|teelöffel|el|tl)`
const COUNT_WORD = '(?:eine?n?|zwei|drei|vier|fünf|sechs|an?|one|two|three|four)'

const LEADING = new RegExp(String.raw`^(${NUMBER}\s?${UNIT}\b\.?|${COUNT_WORD}\s+${UNIT}(?=\s)|${NUMBER}\s?[x×]?(?=\s))\s*(?:[x×]\s+)?(.+)$`, 'i')
/** At the end a bare number stays part of the name („Mehl Type 405“). */
const TRAILING = new RegExp(String.raw`^(.+?)[\s,(]+(${NUMBER}\s?(?:${UNIT}\.?|[x×])|[x×]\s?\d+)\)?$`, 'i')

/** „2 l Milch“, „Milch 2 l“, „6 Eier“, „Mehl 500g“, „3x Joghurt“. */
export function parseItem(text: string): ParsedItem {
  const clean = text.trim().replace(/^(?:[▢☐☑□◻✓✔]\s*|[-*•]\s+)+/, '').replace(/\s+/g, ' ')
  const leading = LEADING.exec(clean)
  if (leading) return { name: capital(leading[2].trim().replace(/^of\s+/i, '')), amount: leading[1].trim() }
  const trailing = TRAILING.exec(clean)
  if (trailing) return { name: capital(trailing[1].trim()), amount: trailing[2].trim() }
  return { name: capital(clean) }
}

function capital(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** Several things at once: „Milch, Eier, 1,5 l Cola“. A comma inside a number does not split. */
export function parseItems(text: string): ParsedItem[] {
  return text
    .split(/[\n;]|(?<!\d),|,(?!\d)/)
    .filter((part) => part.trim())
    .map(parseItem)
}
