import { expect } from 'vitest';
import { type RecipeId, recipe } from '../src/data/recipes';
import type { Kitchen } from '../src/systems/kitchen';

/** Mix a batch of `id` until it lands in the tray. */
export function prepare(k: Kitchen, id: RecipeId) {
  k.select(id);
  const before = k.tray.length;
  while (k.tray.length === before) {
    for (const i of k.missing()) k.add(i);
    k.stir();
  }
}

/** Prepare, cook with perfect timing and plate one batch. */
export function cook(k: Kitchen, id: RecipeId) {
  prepare(k, id);
  expect(k.pour(k.tray.length - 1)).toBe(true);
  const burner = k.burners.findIndex((b) => b.recipe === id);
  for (const stage of recipe(id).stages) {
    k.tick(stage.seconds + 0.5);
    expect(k.act(burner).result).toBe('perfect');
  }
  for (const _ of recipe(id).finish) k.act(burner);
}
