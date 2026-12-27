import { CONFIG } from '../data/config';
import type { IngredientId } from '../data/ingredients';
import { type Recipe, type RecipeId, recipe, type Vessel } from '../data/recipes';
import { costPerBatch, priceOf } from './economy';
import type { GameState } from './state';

export interface Prep {
  recipe: RecipeId;
  mix: number;
  added: IngredientId[];
  stirs: number;
}
export interface Burner {
  vessel: Vessel;
  recipe: RecipeId | null;
  stage: number;
  t: number;
  score: number;
  finishStep: number;
}
export interface Pitha {
  uid: number;
  recipe: RecipeId;
  quality: number;
  age: number;
  drizzled: boolean;
}
export type Timing = 'cooking' | 'early' | 'perfect' | 'late' | 'burnt';

export class Kitchen {
  prep: Prep | null = null;
  /** Prepared batches waiting for a free burner. */
  tray: RecipeId[] = [];
  burners: Burner[] = [];
  plates: Pitha[] = [];
  private uid = 1;

  constructor(private s: GameState) {
    this.syncBurners();
  }

  syncBurners() {
    const want: Vessel[] = [
      'tawa',
      ...(this.s.upgrades.tawa ? ['tawa' as const] : []),
      'steamer',
      ...(this.s.upgrades.steamer ? ['steamer' as const] : []),
      'handi',
    ];
    this.burners = want.map((vessel) => ({
      vessel,
      recipe: null,
      stage: 0,
      t: 0,
      score: 0,
      finishStep: 0,
    }));
  }

  get plateLimit() {
    return 6 + this.s.upgrades.counter * 3;
  }
  get trayLimit() {
    return 2;
  }

  select(id: RecipeId) {
    if (this.prep && (this.prep.added.length || this.prep.mix)) return false;
    this.prep = { recipe: id, mix: 0, added: [], stirs: 0 };
    return true;
  }

  /** What the current bowl still needs. */
  missing(): IngredientId[] {
    if (!this.prep) return [];
    const need = [...recipe(this.prep.recipe).mixes[this.prep.mix].ingredients];
    for (const a of this.prep.added) need.splice(need.indexOf(a), 1);
    return need;
  }

  add(id: IngredientId): 'added' | 'wrong' | 'none' | 'nostock' {
    if (!this.prep) return 'none';
    const missing = this.missing();
    if (!missing.length) return 'none';
    if (this.s.stock[id] <= 0) return 'nostock';
    this.s.stock[id]--;
    const value = priceOf(this.s, id);
    if (!missing.includes(id)) {
      this.s.today.wasted += value;
      return 'wrong';
    }
    this.s.today.used += value;
    this.prep.added.push(id);
    return 'added';
  }

  stir(): 'stirring' | 'mixdone' | 'batch' | 'trayfull' | 'none' {
    if (!this.prep || this.missing().length) return 'none';
    const r = recipe(this.prep.recipe);
    const mix = r.mixes[this.prep.mix];
    const last = this.prep.mix === r.mixes.length - 1;
    if (this.prep.stirs + 1 >= mix.stirs && last && this.tray.length >= this.trayLimit)
      return 'trayfull';
    if (++this.prep.stirs < mix.stirs) return 'stirring';
    if (!last) {
      this.prep = { recipe: r.id, mix: this.prep.mix + 1, added: [], stirs: 0 };
      return 'mixdone';
    }
    this.tray.push(r.id);
    this.prep = { recipe: r.id, mix: 0, added: [], stirs: 0 };
    return 'batch';
  }

  discardPrep() {
    if (!this.prep) return;
    this.prep = { recipe: this.prep.recipe, mix: 0, added: [], stirs: 0 };
  }

  /** Move a prepared batch onto a matching free burner. */
  pour(trayIndex: number, burnerIndex?: number): boolean {
    const id = this.tray[trayIndex];
    if (!id) return false;
    const vessel = recipe(id).vessel;
    const b =
      burnerIndex === undefined
        ? this.burners.find((x) => x.vessel === vessel && !x.recipe)
        : this.burners[burnerIndex];
    if (!b || b.recipe || b.vessel !== vessel) return false;
    this.tray.splice(trayIndex, 1);
    Object.assign(b, { recipe: id, stage: 0, t: 0, score: 0, finishStep: 0 });
    return true;
  }

  private windows() {
    const up = this.s.upgrades.brass;
    return {
      perfect: CONFIG.perfectWindow + up * CONFIG.brassPerfectBonus,
      late: CONFIG.lateWindow + up * CONFIG.brassLateBonus,
    };
  }

  onHeat(b: Burner) {
    return !!b.recipe && b.stage < recipe(b.recipe).stages.length;
  }

  timing(b: Burner): Timing {
    if (!this.onHeat(b)) return 'cooking';
    const need = recipe(b.recipe!).stages[b.stage].seconds;
    const { perfect, late } = this.windows();
    if (b.t < need * CONFIG.earlyFrom) return 'cooking';
    if (b.t < need) return 'early';
    if (b.t <= need + perfect) return 'perfect';
    if (b.t <= need + perfect + late) return 'late';
    return 'burnt';
  }

  /** Progress ring values, each 0..1 of the full time before burning. */
  ring(b: Burner) {
    const need = recipe(b.recipe!).stages[b.stage].seconds;
    const { perfect, late } = this.windows();
    const total = need + perfect + late;
    return {
      now: Math.min(1, b.t / total),
      greenFrom: need / total,
      greenTo: (need + perfect) / total,
    };
  }

  /** Flip / stir / lift, or a finishing move. Returns the timing achieved. */
  act(i: number): {
    result: Timing | 'finish' | 'plated' | 'binned' | 'platefull' | 'none';
    r?: Recipe;
  } {
    const b = this.burners[i];
    if (!b?.recipe) return { result: 'none' };
    const r = recipe(b.recipe);
    if (this.onHeat(b)) {
      const q = this.timing(b);
      if (q === 'cooking') return { result: 'none', r };
      if (q === 'burnt') {
        this.bin(i);
        return { result: 'binned', r };
      }
      const isLast = b.stage === r.stages.length - 1 && !r.finish.length;
      if (isLast && this.plates.length + r.yield > this.plateLimit)
        return { result: 'platefull', r };
      b.score += q === 'perfect' ? 1 : q === 'late' ? 0.65 : 0.5;
      b.stage++;
      b.t = 0;
      if (isLast) this.plate(b, r);
      return { result: q, r };
    }
    if (b.finishStep === r.finish.length - 1) {
      if (this.plates.length + r.yield > this.plateLimit) return { result: 'platefull', r };
      this.plate(b, r);
      return { result: 'plated', r };
    }
    b.finishStep++;
    return { result: 'finish', r };
  }

  private plate(b: Burner, r: Recipe) {
    const quality = b.score / r.stages.length;
    for (let n = 0; n < r.yield; n++)
      this.plates.push({ uid: this.uid++, recipe: r.id, quality, age: 0, drizzled: false });
    b.recipe = null;
  }

  bin(i: number) {
    const b = this.burners[i];
    if (!b.recipe) return;
    this.s.today.wasted += costPerBatch(this.s, recipe(b.recipe));
    b.recipe = null;
  }

  binPlate(uid: number) {
    const p = this.plates.find((x) => x.uid === uid);
    if (!p) return;
    const r = recipe(p.recipe);
    this.s.today.wasted += Math.round(costPerBatch(this.s, r) / r.yield);
    this.plates = this.plates.filter((x) => x.uid !== uid);
  }

  drizzle(uid: number): boolean {
    const p = this.plates.find((x) => x.uid === uid);
    if (!p || p.drizzled || this.s.stock.nolenGur <= 0) return false;
    this.s.stock.nolenGur--;
    this.s.today.used += priceOf(this.s, 'nolenGur');
    p.drizzled = true;
    return true;
  }

  isCold(p: Pitha) {
    return p.age > CONFIG.coldAfter + this.s.upgrades.counter * 25;
  }

  /** Advance timers. Returns events for sound and visuals. */
  tick(dt: number): { burnt: number[]; ready: number[]; stale: number } {
    const burnt: number[] = [],
      ready: number[] = [];
    this.burners.forEach((b, i) => {
      if (!this.onHeat(b)) return;
      const before = this.timing(b);
      b.t += dt;
      const after = this.timing(b);
      if (before !== after && after === 'perfect') ready.push(i);
      if (before !== after && after === 'burnt') burnt.push(i);
    });
    for (const p of this.plates) p.age += dt;
    const old = this.plates.filter((p) => p.age > CONFIG.staleAfter + this.s.upgrades.counter * 40);
    for (const p of old) this.binPlate(p.uid);
    return { burnt, ready, stale: old.length };
  }
}
