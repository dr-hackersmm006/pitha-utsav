import type { IngredientId } from './ingredients';

export type RecipeId = 'patishapta' | 'chitoi' | 'bhapa' | 'dudhPuli' | 'gokul' | 'malpua';
export type Vessel = 'tawa' | 'steamer' | 'handi';

export interface Mix {
  name: string;
  ingredients: IngredientId[];
  stirs: number;
  verb: string;
}
export interface CookStage {
  action: string;
  label: string;
  seconds: number;
}

export interface Recipe {
  id: RecipeId;
  name: string;
  bengali: string;
  story: string;
  difficulty: 1 | 2 | 3;
  price: number;
  yield: number;
  vessel: Vessel;
  mixes: Mix[];
  stages: CookStage[];
  /** Untimed finishing moves done off the heat. */
  finish: string[];
  /** Customers served (lifetime) needed to unlock. */
  unlockAt: number;
  steps: string[];
}

export const RECIPES: Recipe[] = [
  {
    id: 'patishapta',
    name: 'Patishapta',
    bengali: 'পাটিসাপটা',
    difficulty: 2,
    price: 40,
    yield: 2,
    vessel: 'tawa',
    unlockAt: 0,
    story:
      'A thin rice crepe rolled around coconut and jaggery. Bengali families make it for Poush Sankranti, the mid-January harvest festival.',
    mixes: [
      { name: 'Batter', ingredients: ['riceFlour', 'maida', 'milk'], stirs: 3, verb: 'Whisk' },
      { name: 'Filling', ingredients: ['coconut', 'gur'], stirs: 2, verb: 'Stir' },
    ],
    stages: [
      { action: 'Flip', label: 'First side', seconds: 6 },
      { action: 'Lift', label: 'Second side', seconds: 4 },
    ],
    finish: ['Add filling', 'Roll'],
    steps: [
      'Whisk rice flour, wheat flour and milk',
      'Cook coconut with jaggery for the filling',
      'Pour onto the tawa (flat griddle)',
      'Flip when the ring turns green',
      'Lift, add filling and roll',
    ],
  },
  {
    id: 'chitoi',
    name: 'Chitoi Pitha',
    bengali: 'চিতই পিঠা',
    difficulty: 1,
    price: 22,
    yield: 2,
    vessel: 'tawa',
    unlockAt: 0,
    story:
      'A soft, spongy rice cake baked under a lid in a clay pan. In winter villages it is eaten hot with date palm jaggery.',
    mixes: [{ name: 'Batter', ingredients: ['riceFlour', 'nolenGur'], stirs: 3, verb: 'Whisk' }],
    stages: [{ action: 'Lift', label: 'Baking under lid', seconds: 8 }],
    finish: [],
    steps: [
      'Whisk rice flour batter, keep nolen gur ready',
      'Pour into the hot pan and cover',
      'Lift when the ring turns green',
    ],
  },
  {
    id: 'bhapa',
    name: 'Bhapa Pitha',
    bengali: 'ভাপা পিঠা',
    difficulty: 1,
    price: 32,
    yield: 2,
    vessel: 'steamer',
    unlockAt: 0,
    story:
      '"Bhapa" means steamed. These snowy rice domes hide coconut and jaggery, and are sold from steaming pots on cold mornings.',
    mixes: [
      {
        name: 'Rice mound',
        ingredients: ['riceFlour', 'coconut', 'nolenGur'],
        stirs: 3,
        verb: 'Crumble',
      },
    ],
    stages: [{ action: 'Lift', label: 'Steaming', seconds: 9 }],
    finish: [],
    steps: [
      'Crumble damp rice flour with coconut and nolen gur',
      'Set on the steamer',
      'Lift when the ring turns green',
    ],
  },
  {
    id: 'dudhPuli',
    name: 'Dudh Puli',
    bengali: 'দুধ পুলি',
    difficulty: 3,
    price: 50,
    yield: 2,
    vessel: 'handi',
    unlockAt: 8,
    story:
      '"Dudh" is milk and "puli" is a half-moon dumpling. Coconut-filled rice dumplings are simmered in sweet thickened milk.',
    mixes: [
      { name: 'Dough', ingredients: ['riceFlour'], stirs: 3, verb: 'Knead' },
      { name: 'Puli', ingredients: ['coconut', 'gur'], stirs: 3, verb: 'Fold' },
      { name: 'Sweet milk', ingredients: ['milk', 'milk'], stirs: 1, verb: 'Pour' },
    ],
    stages: [
      { action: 'Stir', label: 'Simmering', seconds: 6 },
      { action: 'Lift', label: 'Thickening', seconds: 7 },
    ],
    finish: [],
    steps: [
      'Knead rice dough',
      'Fill and fold half-moon puli',
      'Simmer in milk',
      'Stir on green, then lift on green',
    ],
  },
  {
    id: 'gokul',
    name: 'Gokul Pitha',
    bengali: 'গোকুল পিঠা',
    difficulty: 2,
    price: 46,
    yield: 2,
    vessel: 'tawa',
    unlockAt: 30,
    story:
      'A coconut-jaggery patty dipped in batter, fried golden and soaked in syrup. A richer treat for guests.',
    mixes: [
      { name: 'Patty', ingredients: ['coconut', 'gur'], stirs: 3, verb: 'Shape' },
      { name: 'Coating', ingredients: ['maida', 'milk'], stirs: 2, verb: 'Dip' },
    ],
    stages: [
      { action: 'Flip', label: 'Frying', seconds: 6 },
      { action: 'Lift', label: 'Golden side', seconds: 5 },
    ],
    finish: ['Soak in syrup'],
    steps: ['Shape coconut-jaggery patties', 'Dip in batter', 'Fry and flip', 'Soak in syrup'],
  },
  {
    id: 'malpua',
    name: 'Malpua',
    bengali: 'মালপোয়া',
    difficulty: 2,
    price: 55,
    yield: 2,
    vessel: 'tawa',
    unlockAt: 60,
    story:
      'A fluffy fried sweet pancake with crisp edges, offered in temples and loved at festivals.',
    mixes: [
      {
        name: 'Batter',
        ingredients: ['maida', 'riceFlour', 'milk', 'nolenGur'],
        stirs: 4,
        verb: 'Beat',
      },
    ],
    stages: [
      { action: 'Flip', label: 'Frying', seconds: 5 },
      { action: 'Lift', label: 'Crisping', seconds: 4 },
    ],
    finish: ['Soak in syrup'],
    steps: ['Beat a sweet batter', 'Fry until the edges crisp', 'Flip, lift and soak'],
  },
];

export const recipe = (id: RecipeId) => RECIPES.find((r) => r.id === id)!;
export const recipeCost = (r: Recipe, priceOf: (i: IngredientId) => number) =>
  r.mixes.flatMap((m) => m.ingredients).reduce((sum, i) => sum + priceOf(i), 0);
