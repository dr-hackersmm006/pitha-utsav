import { describe, expect, it } from 'vitest';
import { newGame } from '../src/systems/state';
import { buy, buyUpgrade, canStillCook, closeDay, restockAll } from '../src/systems/economy';
import { Kitchen } from '../src/systems/kitchen';
import { CustomerDesk } from '../src/systems/customers';
import { CUSTOMERS } from '../src/data/customers';
import { RECIPES, recipe, type RecipeId } from '../src/data/recipes';

function cook(k: Kitchen, id: RecipeId) {
  k.select(id);
  const before = k.tray.length;
  while (k.tray.length === before) {
    k.missing().forEach((i) => k.add(i));
    k.stir();
  }
  expect(k.pour(k.tray.length - 1)).toBe(true);
  const i = k.burners.findIndex((b) => b.recipe === id);
  for (const stage of recipe(id).stages) { k.tick(stage.seconds + 0.5); expect(k.act(i).result).toBe('perfect'); }
  recipe(id).finish.forEach(() => k.act(i));
}

describe('kitchen', () => {
  it('cooks every recipe into plated pithas', () => {
    for (const r of RECIPES) {
      const s = newGame('T', 1);
      const k = new Kitchen(s);
      cook(k, r.id);
      expect(k.plates).toHaveLength(r.yield);
      expect(k.plates[0].quality).toBe(1);
    }
  });
  it('burns food left too long and records the waste', () => {
    const s = newGame('T', 1), k = new Kitchen(s);
    k.select('chitoi'); k.missing().forEach((i) => k.add(i)); k.stir(); k.stir(); k.stir(); k.pour(0);
    k.tick(60);
    expect(k.act(0).result).toBe('binned');
    expect(s.today.wasted).toBeGreaterThan(0);
  });
});

describe('customers', () => {
  it('pays and reviews a served order', () => {
    const s = newGame('T', 1), k = new Kitchen(s), d = new CustomerDesk(s, () => 0.9);
    const c = d.create(CUSTOMERS[0]);
    d.queue.push(c);
    let done;
    for (const item of c.items) while (item.got < item.qty) {
      if (!k.plates.some((p) => p.recipe === item.recipe)) cook(k, item.recipe);
      const p = k.plates.splice(k.plates.findIndex((x) => x.recipe === item.recipe), 1)[0];
      if (c.drizzle) p.drizzled = true;
      done = d.serve(c, p, false).done;
    }
    expect(done?.stars).toBe(5);
    expect(s.money).toBeGreaterThan(500);
  });
  it('loses a customer whose patience runs out', () => {
    const s = newGame('T', 1), d = new CustomerDesk(s);
    d.queue.push(d.create(CUSTOMERS[1]));
    expect(d.tick(999, 0.1, false).departed[0].left).toBe('angry');
    expect(s.today.lost).toBe(1);
  });
});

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
    Object.keys(s.stock).forEach((k) => (s.stock[k as keyof typeof s.stock] = 0));
    expect(canStillCook(s)).toBe(true);
    s.money = 0;
    expect(canStillCook(s)).toBe(false);
  });
});
