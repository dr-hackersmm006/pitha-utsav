import { describe, expect, it } from 'vitest';
import { CONFIG } from '../src/data/config';
import { RECIPES } from '../src/data/recipes';
import { Kitchen } from '../src/systems/kitchen';
import { newGame } from '../src/systems/state';
import { cook, prepare } from './helpers';

const setup = () => {
  const s = newGame('T', 1);
  return { s, k: new Kitchen(s) };
};

describe('kitchen', () => {
  it('cooks every recipe into plated pithas', () => {
    for (const r of RECIPES) {
      const { k } = setup();
      cook(k, r.id);
      expect(k.plates).toHaveLength(r.yield);
      expect(k.plates[0].quality).toBe(1);
    }
  });

  it('burns food left too long and records the waste', () => {
    const { s, k } = setup();
    prepare(k, 'chitoi');
    k.pour(0);
    k.tick(60);
    expect(k.act(0).result).toBe('binned');
    expect(s.today.wasted).toBeGreaterThan(0);
  });

  it('wastes a wrong ingredient', () => {
    const { s, k } = setup();
    k.select('chitoi');
    const before = s.stock.milk;
    expect(k.add('milk')).toBe('wrong');
    expect(s.stock.milk).toBe(before - 1);
    expect(s.today.wasted).toBeGreaterThan(0);
  });

  it('holds only two prepared batches', () => {
    const { k } = setup();
    prepare(k, 'chitoi');
    prepare(k, 'chitoi');
    for (const i of k.missing()) k.add(i);
    k.stir();
    k.stir();
    expect(k.stir()).toBe('trayfull');
  });

  it('adds nolen gur once per pitha', () => {
    const { s, k } = setup();
    cook(k, 'chitoi');
    const before = s.stock.nolenGur;
    expect(k.drizzle(k.plates[0].uid)).toBe(true);
    expect(k.drizzle(k.plates[0].uid)).toBe(false);
    expect(s.stock.nolenGur).toBe(before - 1);
  });

  it('lets finished food turn cold and then stale', () => {
    const { k } = setup();
    cook(k, 'chitoi');
    k.tick(CONFIG.coldAfter + 1);
    expect(k.isCold(k.plates[0])).toBe(true);
    expect(k.tick(CONFIG.staleAfter).stale).toBe(2);
    expect(k.plates).toHaveLength(0);
  });
});
