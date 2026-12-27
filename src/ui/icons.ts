import { foodIcon, ingredientIcon } from '../art/food';
import { uri } from '../art/svg';
import type { IngredientId } from '../data/ingredients';
import type { RecipeId } from '../data/recipes';

const cache = new Map<string, string>();
const memo = (key: string, make: () => string) => cache.get(key) ?? (cache.set(key, uri(make())), cache.get(key)!);

export const ing = (id: IngredientId) => `<img src="${memo(id, () => ingredientIcon(id))}" alt="" draggable="false">`;
export const food = (id: RecipeId, done = 1, drizzled = false) =>
  `<img src="${memo(`${id}${done}${drizzled}`, () => foodIcon(id, done, drizzled))}" alt="" draggable="false">`;
