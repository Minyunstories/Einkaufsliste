/** Lower case, without umlauts: „Äpfel“, „Aepfel“ and „apfel“ share one spelling. */
export function fold(text: string): string {
  return text
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .replace(/ae/g, 'a')
    .replace(/oe/g, 'o')
    .replace(/ue/g, 'u')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
}

export function wordsOf(text: string): string[] {
  return fold(text)
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
}

/** The word and what may be left of it without a plural ending. */
export function forms(word: string): string[] {
  const result = [word]
  for (const ending of ['en', 'er', 'e', 'n', 's']) {
    if (word.endsWith(ending) && word.length - ending.length >= 2) result.push(word.slice(0, -ending.length))
  }
  return result
}

function stem(word: string): string {
  if (word === 'eier') return 'ei'
  const cut = ['en', 'er', 'e', 'n'].find((ending) => word.endsWith(ending) && word.length - ending.length >= 3)
  const short = cut ? word.slice(0, -cut.length) : word
  return short.endsWith('s') && short.length >= 4 ? short.slice(0, -1) : short
}

/** The same for „Tomate“ and „Tomaten“. What is learned by hand is kept under this key. */
export function productKey(name: string): string {
  return wordsOf(name).map(stem).join(' ') || name.trim().toLowerCase()
}
