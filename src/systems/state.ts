import { CONFIG } from '../data/config';
import { INGREDIENTS, type IngredientId } from '../data/ingredients';
import { RECIPES, type RecipeId } from '../data/recipes';
import type { UpgradeId } from '../data/upgrades';

export interface Ledger {
  year: number;
  day: number;
  revenue: number;
  tips: number;
  ingredients: number;
  used: number;
  wasted: number;
  rent: number;
  utilities: number;
  maintenance: number;
  other: number;
  upgrades: number;
  served: number;
  lost: number;
  pithas: number;
  stars: number[];
}

export interface Review {
  name: string;
  stars: number;
  text: string;
  year: number;
  day: number;
}

export interface GameState {
  version: 1;
  cookName: string;
  duration: 1 | 7;
  year: number;
  day: number;
  money: number;
  stock: Record<IngredientId, number>;
  prices: Record<RecipeId, number>;
  upgrades: Record<UpgradeId, number>;
  reputation: number;
  totals: {
    served: number;
    pithas: number;
    revenue: number;
    expenses: number;
    byRecipe: Partial<Record<RecipeId, { sold: number; revenue: number }>>;
  };
  today: Ledger;
  history: Ledger[];
  reviews: Review[];
}

export const emptyLedger = (year: number, day: number): Ledger => ({
  year,
  day,
  revenue: 0,
  tips: 0,
  ingredients: 0,
  used: 0,
  wasted: 0,
  rent: 0,
  utilities: 0,
  maintenance: 0,
  other: 0,
  upgrades: 0,
  served: 0,
  lost: 0,
  pithas: 0,
  stars: [],
});

export function newGame(cookName: string, duration: 1 | 7): GameState {
  const stock = { riceFlour: 12, maida: 5, milk: 6, coconut: 7, gur: 5, nolenGur: 7 } as Record<
    IngredientId,
    number
  >;
  const prices = Object.fromEntries(RECIPES.map((r) => [r.id, r.price])) as Record<
    RecipeId,
    number
  >;
  return {
    version: 1,
    cookName,
    duration,
    year: 1,
    day: 1,
    money: CONFIG.startMoney,
    stock,
    prices,
    upgrades: { tawa: 0, steamer: 0, brass: 0, cooler: 0, decor: 0, counter: 0, bench: 0 },
    reputation: 3.5,
    totals: { served: 0, pithas: 0, revenue: 0, expenses: 0, byRecipe: {} },
    today: emptyLedger(1, 1),
    history: [],
    reviews: [],
  };
}

const KEY = 'pitha-utsav-save-v1';

export function save(s: GameState): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}

export function load(): GameState | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as GameState;
    const ok =
      s.version === 1 &&
      typeof s.money === 'number' &&
      typeof s.cookName === 'string' &&
      INGREDIENTS.every((i) => typeof s.stock?.[i.id] === 'number') &&
      !!s.totals &&
      !!s.today;
    return ok ? s : null;
  } catch {
    return null;
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* storage unavailable */
  }
}
