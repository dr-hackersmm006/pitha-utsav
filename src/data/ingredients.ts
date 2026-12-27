export type IngredientId = 'riceFlour' | 'maida' | 'milk' | 'coconut' | 'gur' | 'nolenGur';

export interface Ingredient {
  id: IngredientId;
  name: string;
  /** Compact label for the ingredient shelf. */
  shortName: string;
  bengali: string;
  note: string;
  price: number;
  /** Fraction of stock lost overnight without storage upgrades. */
  spoil: number;
  lowAt: number;
  unit: string;
}

export const INGREDIENTS: Ingredient[] = [
  {
    id: 'riceFlour',
    name: 'Rice flour',
    shortName: 'Rice flour',
    bengali: 'Chaler guro',
    note: 'Ground from new winter rice. The base of most pithas.',
    price: 6,
    spoil: 0,
    lowAt: 3,
    unit: 'bowl',
  },
  {
    id: 'maida',
    name: 'Wheat flour',
    shortName: 'Wheat flour',
    bengali: 'Moyda',
    note: 'Makes crepes soft enough to roll.',
    price: 4,
    spoil: 0,
    lowAt: 2,
    unit: 'bowl',
  },
  {
    id: 'milk',
    name: 'Milk',
    shortName: 'Milk',
    bengali: 'Dudh',
    note: 'Fresh milk spoils fast. Buy what you will use.',
    price: 10,
    spoil: 0.5,
    lowAt: 2,
    unit: 'jug',
  },
  {
    id: 'coconut',
    name: 'Coconut',
    shortName: 'Coconut',
    bengali: 'Narkel',
    note: 'Freshly grated for sweet fillings.',
    price: 12,
    spoil: 0.25,
    lowAt: 2,
    unit: 'half',
  },
  {
    id: 'gur',
    name: 'Jaggery',
    shortName: 'Jaggery',
    bengali: 'Akher gur',
    note: 'Unrefined cane sugar.',
    price: 9,
    spoil: 0.05,
    lowAt: 2,
    unit: 'lump',
  },
  {
    id: 'nolenGur',
    name: 'Date palm jaggery',
    shortName: 'Nolen gur',
    bengali: 'Nolen gur',
    note: 'Winter-only treasure tapped from date palms.',
    price: 14,
    spoil: 0.1,
    lowAt: 2,
    unit: 'pot',
  },
];

export const ingredient = (id: IngredientId) => INGREDIENTS.find((i) => i.id === id)!;
