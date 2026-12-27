import { CONFIG } from '../data/config';
import { INGREDIENTS, type IngredientId, ingredient } from '../data/ingredients';
import { RECIPES, type Recipe, type RecipeId, recipeCost } from '../data/recipes';
import { UPGRADES, type UpgradeId } from '../data/upgrades';
import { emptyLedger, type GameState, type Ledger } from './state';

const inflate = (base: number, year: number, rate = CONFIG.inflation) =>
  Math.round(base * (1 + rate * (year - 1)));

export const priceOf = (s: GameState, id: IngredientId) =>
  inflate(ingredient(id).price, s.year, CONFIG.inflation / 2);
export const fairPrice = (s: GameState, r: Recipe) =>
  inflate(r.price, s.year, CONFIG.inflation / 2);
export const costPerBatch = (s: GameState, r: Recipe) => recipeCost(r, (i) => priceOf(s, i));
export const unlocked = (s: GameState) => RECIPES.filter((r) => s.totals.served >= r.unlockAt);

export function buy(s: GameState, id: IngredientId, qty: number): boolean {
  const cost = priceOf(s, id) * qty;
  if (qty <= 0 || cost > s.money) return false;
  s.money -= cost;
  s.stock[id] += qty;
  s.today.ingredients += cost;
  s.totals.expenses += cost;
  return true;
}

/** Top every ingredient up to `target`, cheapest first, as far as money allows. */
export function restockAll(s: GameState, target: number): number {
  const before = s.money;
  for (let level = 1; level <= target; level++) {
    for (const i of INGREDIENTS) if (s.stock[i.id] < level) buy(s, i.id, 1);
  }
  return before - s.money;
}

export function buyUpgrade(s: GameState, id: UpgradeId): boolean {
  const u = UPGRADES.find((x) => x.id === id)!;
  const cost = u.costs[s.upgrades[id]];
  if (cost === undefined || cost > s.money) return false;
  s.money -= cost;
  s.upgrades[id]++;
  s.today.upgrades += cost;
  s.totals.expenses += cost;
  return true;
}

export function dailyBills(s: GameState) {
  const burners =
    2 +
    s.upgrades.tawa +
    s.upgrades.steamer +
    (unlocked(s).some((r) => r.vessel === 'handi') ? 1 : 0);
  const levels = Object.values(s.upgrades).reduce((a, b) => a + b, 0);
  // Rent climbs a little each festival day and each year.
  const rent = inflate(CONFIG.rent + (s.day - 1) * 8, s.year, CONFIG.inflation * 1.5);
  const utilities = inflate(CONFIG.utilitiesPerBurner * burners, s.year);
  const maintenance = inflate(CONFIG.maintenancePerUpgrade * (1 + levels), s.year);
  const other = inflate(CONFIG.otherExpenses, s.year);
  return { rent, utilities, maintenance, other, total: rent + utilities + maintenance + other };
}

export function spoilage(s: GameState): { id: IngredientId; qty: number; value: number }[] {
  const keep = 1 - s.upgrades.cooler * 0.28;
  return INGREDIENTS.map((i) => {
    const qty = Math.min(s.stock[i.id], Math.floor(s.stock[i.id] * i.spoil * keep));
    return { id: i.id, qty, value: qty * priceOf(s, i.id) };
  }).filter((x) => x.qty > 0);
}

export interface DayResult {
  ledger: Ledger;
  spoiled: ReturnType<typeof spoilage>;
  bankrupt: boolean;
  yearEnded: boolean;
  permit: number;
  profit: number;
}

export const operatingProfit = (l: Ledger) =>
  l.revenue + l.tips - l.ingredients - l.rent - l.utilities - l.maintenance - l.other;

export const yearPermit = (s: GameState) => inflate(s.duration === 7 ? 350 : 60, s.year + 1);

/** Close the books for the day and move the calendar forward. */
export function closeDay(s: GameState): DayResult {
  const bills = dailyBills(s);
  s.money -= bills.total;
  s.totals.expenses += bills.total;
  Object.assign(s.today, {
    rent: bills.rent,
    utilities: bills.utilities,
    maintenance: bills.maintenance,
    other: bills.other,
  });

  const spoiled = spoilage(s);
  for (const x of spoiled) {
    s.stock[x.id] -= x.qty;
    s.today.wasted += x.value;
  }

  const ledger = s.today;
  s.history.push(ledger);
  if (s.history.length > 30) s.history.shift();

  const yearEnded = s.day >= s.duration;
  let permit = 0;
  if (yearEnded) {
    permit = yearPermit(s);
    s.money -= permit;
    s.totals.expenses += permit;
    ledger.other += permit;
  }
  const bankrupt = s.money < 0;
  if (yearEnded) {
    s.year++;
    s.day = 1;
  } else s.day++;
  s.today = emptyLedger(s.year, s.day);
  return { ledger, spoiled, bankrupt, yearEnded, permit, profit: operatingProfit(ledger) };
}

/** True when some unlocked recipe can be made now, or after buying what is missing. */
export function canStillCook(s: GameState): boolean {
  return unlocked(s).some((r) => {
    const need: Partial<Record<IngredientId, number>> = {};
    for (const i of r.mixes.flatMap((m) => m.ingredients)) need[i] = (need[i] ?? 0) + 1;
    const missing = (Object.entries(need) as [IngredientId, number][]).reduce(
      (sum, [i, n]) => sum + Math.max(0, n - s.stock[i]) * priceOf(s, i),
      0,
    );
    return missing <= s.money;
  });
}

export function bestRecipe(s: GameState): RecipeId | null {
  const e = Object.entries(s.totals.byRecipe) as [RecipeId, { sold: number; revenue: number }][];
  return e.sort((a, b) => b[1].revenue - a[1].revenue)[0]?.[0] ?? null;
}

export const totalProfit = (s: GameState) => s.totals.revenue - s.totals.expenses;
