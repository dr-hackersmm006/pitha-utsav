import { describe, expect, it } from 'vitest';
import { CUSTOMERS } from '../src/data/customers';
import { CustomerDesk } from '../src/systems/customers';
import { Kitchen } from '../src/systems/kitchen';
import { newGame } from '../src/systems/state';
import { cook } from './helpers';

describe('customers', () => {
  it('pays and reviews a served order', () => {
    const s = newGame('T', 1);
    const k = new Kitchen(s);
    const desk = new CustomerDesk(s, () => 0.9);
    const guest = desk.create(CUSTOMERS[0]);
    desk.queue.push(guest);
    let done: ReturnType<typeof desk.serve>['done'];
    for (const item of guest.items) {
      while (item.got < item.qty) {
        if (!k.plates.some((p) => p.recipe === item.recipe)) cook(k, item.recipe);
        const at = k.plates.findIndex((p) => p.recipe === item.recipe);
        const [plate] = k.plates.splice(at, 1);
        if (guest.drizzle) plate.drizzled = true;
        done = desk.serve(guest, plate, false).done;
      }
    }
    expect(done?.stars).toBe(5);
    expect(s.money).toBeGreaterThan(500);
    expect(s.reviews).toHaveLength(1);
  });

  it('loses a customer whose patience runs out', () => {
    const s = newGame('T', 1);
    const desk = new CustomerDesk(s);
    desk.queue.push(desk.create(CUSTOMERS[1]));
    expect(desk.tick(999, 0.1, false).departed[0].left).toBe('angry');
    expect(s.today.lost).toBe(1);
  });

  it('rejects a pitha that was not ordered and costs patience', () => {
    const s = newGame('T', 1);
    const desk = new CustomerDesk(s, () => 0.9);
    const guest = desk.create(CUSTOMERS[0]);
    const before = guest.patience;
    const plate = { uid: 1, recipe: 'malpua' as const, quality: 1, age: 0, drizzled: false };
    guest.items = [{ recipe: 'chitoi', qty: 1, got: 0 }];
    expect(desk.serve(guest, plate, false).ok).toBe(false);
    expect(guest.patience).toBeLessThan(before);
  });

  it('can drive guests away when prices are far above fair', () => {
    const s = newGame('T', 1);
    for (const id of Object.keys(s.prices) as (keyof typeof s.prices)[]) s.prices[id] *= 2;
    const desk = new CustomerDesk(s, () => 0);
    expect(desk.tick(10, 0.1, true).departed[0].left).toBe('pricey');
    expect(desk.queue).toHaveLength(0);
  });
});
