import { describe, expect, it } from 'vitest';
import {
  buy,
  buyUpgrade,
  canStillCook,
  closeDay,
  priceOf,
  restockAll,
  spoilage,
  unlocked,
} from '../src/systems/economy';
import { newGame } from '../src/systems/state';

describe('economy', () => {
  it('buys, upgrades and restocks only when affordable', () => {
    const s = newGame('T', 1);
    expect(buy(s, 'milk', 2)).toBe(true);
    expect(s.money).toBe(480);
    expect(buyUpgrade(s, 'brass')).toBe(true);
    expect(buyUpgrade(s, 'brass')).toBe(false);
    restockAll(s, 999);
    expect(s.money).toBeGreaterThanOrEqual(0);
  });

  it('charges bills, rolls the year over and keeps progress', () => {
    const s = newGame('T', 1);
    s.upgrades.decor = 1;
    const res = closeDay(s);
    expect(res.yearEnded).toBe(true);
    expect([s.year, s.day, s.upgrades.decor]).toEqual([2, 1, 1]);
    expect(s.money).toBeLessThan(500);
  });

  it('goes bankrupt when bills exceed money', () => {
    const s = newGame('T', 7);
    s.money = 10;
    expect(closeDay(s).bankrupt).toBe(true);
  });

  it('detects when nothing can be cooked any more', () => {
    const s = newGame('T', 1);
    for (const id of Object.keys(s.stock) as (keyof typeof s.stock)[]) s.stock[id] = 0;
    expect(canStillCook(s)).toBe(true);
    s.money = 0;
    expect(canStillCook(s)).toBe(false);
  });

  it('spoils less with a clay cooler', () => {
    const s = newGame('T', 1);
    s.stock.milk = 10;
    const lost = () => spoilage(s).find((x) => x.id === 'milk')?.qty ?? 0;
    const without = lost();
    s.upgrades.cooler = 3;
    expect(lost()).toBeLessThan(without);
  });

  it('raises ingredient prices in later years', () => {
    const s = newGame('T', 1);
    const first = priceOf(s, 'milk');
    s.year = 5;
    expect(priceOf(s, 'milk')).toBeGreaterThan(first);
  });

  it('unlocks recipes as customers are served', () => {
    const s = newGame('T', 1);
    expect(unlocked(s).map((r) => r.id)).toEqual(['patishapta', 'chitoi', 'bhapa']);
    s.totals.served = 60;
    expect(unlocked(s)).toHaveLength(6);
  });
});
