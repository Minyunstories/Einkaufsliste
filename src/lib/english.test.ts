import { expect, test } from 'vitest'
import { classify } from './classify'
import { toMetric } from './convert'
import { PRODUCTS_EN } from './products.en'
import { readRecipe } from './recipe'
import { wordsOf } from './words'

const EXPECTED: Record<string, string> = {
  obst: 'apples, potatoes, carrots, red bell pepper, bell peppers, mushrooms, baby spinach, lemon, fresh parsley, yellow onion, garlic cloves, strawberries, cherry tomatoes, lemon juice, green beans, sweet potatoes',
  brot: 'bread, hamburger buns, garlic bread, flour tortillas',
  fruehstueck: 'honey, rolled oats, peanut butter, maple syrup, green tea',
  vorrat: 'white rice, chicken stock, beef broth, soy sauce, coconut milk, tomato paste, black beans, chickpeas, crushed tomatoes, chicken noodle soup',
  backen: 'all-purpose flour, brown sugar, baking powder, vanilla extract, chocolate chips, cinnamon, ground black pepper, kosher salt, olive oil, peanut oil, garlic powder, smoked paprika, cornstarch, red pepper flakes, dried basil',
  fleisch: 'ground beef, chicken breasts, boneless skinless chicken thighs, bacon, Italian sausage, salmon, shrimp',
  kuehlregal: 'milk, large eggs, unsalted butter, cream cheese, heavy cream, sour cream, shredded cheddar cheese, plain Greek yogurt, almond milk',
  snacks: 'dark chocolate, walnuts, sour cream chips, peanut butter cookies, Mint Schokolade',
  getraenke: 'water, dry white wine, orange juice, beer, Dr Pepper, Ginger Ale',
  tiefkuehl: 'frozen peas, vanilla ice cream, ice cubes',
}

test.each(Object.entries(EXPECTED))('%s', (aisle, text) => {
  const wrong = text.split(', ').map((name) => `${name} → ${classify(name) ?? 'sonstiges'}`).filter((line) => !line.endsWith(`→ ${aisle}`))
  expect(wrong).toEqual([])
})

test('the English words leave German ones alone', () => {
  expect(classify('Erdbeer Joghurt')).toBe('kuehlregal')
  expect(classify('Paprika')).toBe('obst')
  expect(classify('Paprika', '1 TL')).toBe('backen')
  expect(classify('Eis')).toBe('tiefkuehl')
})

test('no English product stands in two aisles', () => {
  const seen = new Map<string, string>()
  const twice: string[] = []
  for (const [aisle, text] of Object.entries(PRODUCTS_EN)) {
    for (const entry of text.split(',')) {
      const key = wordsOf(entry).join('')
      if (seen.has(key) && seen.get(key) !== aisle) twice.push(key)
      seen.set(key, aisle)
    }
  }
  expect(twice).toEqual([])
})

test.each([
  ['2 cups', 'flour', '≈ 250 g'],
  ['1 1/2 cups', 'milk', '≈ 360 ml'],
  ['½ cup', 'butter', '≈ 110 g'],
  ['8 oz', 'cream cheese', '≈ 230 g'],
  ['1-2 lbs', 'beef', '≈ 450–910 g'],
  ['3 lb', 'potatoes', '≈ 1,4 kg'],
  ['1 stick', 'butter', '≈ 110 g'],
  ['1 stick', 'cinnamon', undefined],
  ['500 g', 'flour', undefined],
  ['2 cans', 'beans', undefined],
])('%s of %s', (amount, name, metric) => expect(toMetric(amount, name)).toBe(metric))

test('an English recipe', () => {
  const read = readRecipe(`Ingredients
US Customary
For the dough
▢ 2 cups all-purpose flour
▢ 1 tsp paprika
▢ 1/2 cup (113 g) unsalted butter, softened
▢ 2 large eggs
▢ 1 lb ground beef
▢ 3 cloves garlic, minced
▢ 1 (14 oz) can diced tomatoes
▢ 1 14-ounce can black beans
▢ a pinch of salt
▢ 1 to 2 onions
▢ black pepper to taste
▢ Salt and pepper
▢ 1 cup warm water
Instructions
Mix everything.`)
  expect(read.map((i) => `${i.pantry ? '(' : ''}${[i.amount, i.name].filter(Boolean).join(' | ')}${i.note ? ` # ${i.note}` : ''}`)).toEqual([
    '2 cups ≈ 250 g | All-purpose flour',
    '(1 tsp | Paprika',
    '1/2 cup | Unsalted butter # softened, 113 g',
    '2 | Large eggs',
    '1 lb ≈ 450 g | Ground beef',
    '3 cloves | Garlic # minced',
    '1 can | Diced tomatoes # 14 oz ≈ 400 g',
    '1 can | Black beans # 14-ounce ≈ 400 g',
    '(a pinch | Salt',
    '1 to 2 | Onions',
    '(Black pepper # to taste',
    '(Salt',
    '(Pepper',
    '(1 cup | Warm water',
  ])
})

test('what real pages do: tabs after the heading, two amounts, parts, remarks on their own line', () => {
  const read = readRecipe(`Ingredients
Nutrition
Units:
Cups
750g lean beef mince
600 g / 1.2 lb scotch fillet steak (Note 1)
50 g / 3 tbsp butter
250 – 300 g / 8 – 10 oz egg noodles
Frosting
1 1/4 cups (106g) cocoa powder*
20 tablespoons butter
125g ball mozzarella
torn into thin strips
chopped chives
Salt and pepper, to taste
Prevent your screen from going dark
Method
Heat 2 tbsp oil.`)
  expect(read.map((i) => `${i.pantry ? '(' : ''}${[i.amount, i.name].filter(Boolean).join(' | ')}${i.note ? ` # ${i.note}` : ''}`)).toEqual([
    '750g | Lean beef mince',
    '600 g | Scotch fillet steak',
    '50 g | Butter',
    '250 – 300 g | Egg noodles',
    '1 1/4 cups | Cocoa powder # 106g',
    '20 tablespoons | Butter',
    '125g | Ball mozzarella # torn into thin strips',
    'Chopped chives',
    '(Salt',
    '(Pepper',
  ])
})
