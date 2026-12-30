/** Every stored record. Deleting keeps a tombstone (deleted: true) so other devices learn of it. */
export interface Base {
  id: string
  /** ISO time of the last change; the newer one wins when two devices disagree. */
  updatedAt: string
  deleted?: true
}

export interface ShoppingList extends Base {
  name: string
  /** A colour from LIST_COLORS. */
  color: string
  order: number
}

/** A department of the supermarket („Abteilung“). Their order is the way through the shop. */
export interface Aisle extends Base {
  name: string
  color: string
  order: number
}

/** Something to buy. Its aisle is not stored here: it follows from the name (see aisleIdOf). */
export interface Item extends Base {
  /** ISO time it was made; never changes, decides the file it is stored in. */
  createdAt: string
  listId: string
  name: string
  /** As written, e.g. „500 g“. */
  amount?: string
  note?: string
  /** ISO time it went into the cart. */
  doneAt?: string
  order: number
}

/** An aisle chosen by hand, for this product on every list. The id is the product's key (see productKey). */
export interface Learned extends Base {
  name: string
  aisleId: string
}

export const LIST_COLORS = ['#ffad5c', '#3ddc97', '#5aa9ff', '#c48bff', '#ff8fb1', '#f2e15a', '#4fd1c5', '#ff7a6b'] as const

/** Everything unknown lands here. This aisle cannot be deleted. */
export const OTHER_AISLE = 'sonstiges'

/** Fixed ids: the dictionary (src/lib/products.ts) points to them, and two devices never make them twice. */
export const STARTER_AISLES = [
  { id: 'obst', name: 'Obst & Gemüse', color: '#5fd068' },
  { id: 'brot', name: 'Brot & Backwaren', color: '#d9a066' },
  { id: 'fruehstueck', name: 'Frühstück, Kaffee & Tee', color: '#c98d5a' },
  { id: 'vorrat', name: 'Nudeln, Reis & Konserven', color: '#f2c14e' },
  { id: 'backen', name: 'Backen, Gewürze & Öl', color: '#ffb48a' },
  { id: 'fleisch', name: 'Fleisch, Wurst & Fisch', color: '#ff7a6b' },
  { id: 'kuehlregal', name: 'Milch, Käse & Kühlregal', color: '#8cc3ff' },
  { id: 'snacks', name: 'Süßes & Snacks', color: '#ff8fb1' },
  { id: 'getraenke', name: 'Getränke', color: '#4fd1c5' },
  { id: 'drogerie', name: 'Drogerie & Hygiene', color: '#c48bff' },
  { id: 'haushalt', name: 'Haushalt & Putzen', color: '#9fb0c8' },
  { id: 'tier', name: 'Tierbedarf', color: '#b8c95a' },
  { id: 'tiefkuehl', name: 'Tiefkühl', color: '#5aa9ff' },
  { id: OTHER_AISLE, name: 'Sonstiges', color: '#7d8aa0' },
] as const

export type StarterAisleId = (typeof STARTER_AISLES)[number]['id']
