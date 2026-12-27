import { foodIcon, ingredientIcon } from '../art/food';
import { uri } from '../art/svg';
import type { IngredientId } from '../data/ingredients';
import type { RecipeId } from '../data/recipes';

const cache = new Map<string, string>();
/** Builds each icon once, then reuses its data URI. */
function memo(key: string, make: () => string) {
  let data = cache.get(key);
  if (!data) {
    data = uri(make());
    cache.set(key, data);
  }
  return data;
}

export const ing = (id: IngredientId) =>
  `<img src="${memo(id, () => ingredientIcon(id))}" alt="" draggable="false">`;
export const food = (id: RecipeId, done = 1, drizzled = false) =>
  `<img src="${memo(`${id}${done}${drizzled}`, () => foodIcon(id, done, drizzled))}" alt="" draggable="false">`;
