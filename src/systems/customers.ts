import { CONFIG } from '../data/config';
import { CUSTOMERS, type CustomerType, type Mood } from '../data/customers';
import { type RecipeId, recipe } from '../data/recipes';
import { fairPrice, unlocked } from './economy';
import type { Pitha } from './kitchen';
import type { GameState, Review } from './state';

export interface OrderItem {
  recipe: RecipeId;
  qty: number;
  got: number;
}
export interface Customer {
  uid: number;
  type: CustomerType;
  name: string;
  slot: number;
  items: OrderItem[];
  drizzle: boolean;
  patience: number;
  maxPatience: number;
  served: Pitha[];
  cold: number;
  missedDrizzle: number;
  line: string;
}
export interface Departure {
  customer: Customer;
  stars: number;
  mood: Mood;
  text: string;
  paid: number;
  tip: number;
  left: 'served' | 'angry' | 'pricey';
}

export const REACTIONS = ['Angry', 'Disappointed', 'Neutral', 'Satisfied', 'Very happy'];

const pick = <T>(a: T[], rand: () => number) => a[Math.floor(rand() * a.length)];

export class CustomerDesk {
  queue: Customer[] = [];
  private next: number = CONFIG.firstArrival;
  private uid = 1;

  constructor(
    private s: GameState,
    private rand: () => number = Math.random,
  ) {}

  get slots() {
    return 3 + this.s.upgrades.bench;
  }
  /** How far into the whole career we are, in festival days. */
  get progress() {
    return (this.s.year - 1) * this.s.duration + this.s.day - 1;
  }

  private interval(dayFraction: number) {
    const rush = CONFIG.rushes.some((r) => dayFraction >= r.from && dayFraction <= r.to);
    let secs = CONFIG.arrivalGap - Math.min(5, this.progress * 0.8);
    secs -= (this.s.reputation - 3) * 1.4 + this.s.upgrades.decor * 0.8;
    if (rush) secs *= CONFIG.rushGapFactor;
    return Math.max(CONFIG.minArrivalGap, secs) * (0.8 + this.rand() * 0.4);
  }

  private chooseType(): CustomerType {
    const pool = CUSTOMERS.filter(
      (c) => this.progress >= c.fromDay && !this.queue.some((q) => q.type.id === c.id),
    );
    let roll = this.rand() * pool.reduce((a, c) => a + c.weight, 0);
    for (const c of pool) {
      roll -= c.weight;
      if (roll <= 0) return c;
    }
    return pool[0];
  }

  create(type = this.chooseType()): Customer {
    const menu = unlocked(this.s);
    const choose = () => {
      const fav = menu.find((r) => r.id === type.favorite);
      return fav && this.rand() < 0.45 ? fav.id : pick(menu, this.rand).id;
    };
    const growth = Math.min(1, 0.15 + this.progress * 0.12);
    const qty = 1 + (this.rand() < growth ? Math.floor(this.rand() * type.maxQty) : 0);
    const items: OrderItem[] = [{ recipe: choose(), qty, got: 0 }];
    if (this.progress >= 1 && this.rand() < Math.min(0.5, 0.15 * this.progress)) {
      const second = choose();
      if (second !== items[0].recipe) items.push({ recipe: second, qty: 1, got: 0 });
    }
    const pieces = items.reduce((a, i) => a + i.qty, 0);
    const patience = type.patience + pieces * 14 + Math.max(0, 25 - this.progress * 6);
    const used = new Set(this.queue.map((c) => c.slot));
    let slot = 0;
    while (used.has(slot)) slot++;
    return {
      uid: this.uid++,
      type,
      name: pick(type.names, this.rand),
      slot,
      items,
      drizzle: this.rand() < type.drizzle * (this.progress === 0 ? 0.5 : 1),
      patience,
      maxPatience: patience,
      served: [],
      cold: 0,
      missedDrizzle: 0,
      line: pick(type.hello, this.rand),
    };
  }

  /** Spawns and drains patience. */
  tick(
    dt: number,
    dayFraction: number,
    open: boolean,
  ): { arrived: Customer[]; departed: Departure[] } {
    const arrived: Customer[] = [],
      departed: Departure[] = [];
    for (const c of [...this.queue]) {
      c.patience -= dt;
      if (c.patience <= 0) departed.push(this.leave(c, 'angry'));
    }
    if (open) this.next -= dt;
    if (open && this.next <= 0) {
      if (this.queue.length < this.slots) {
        const c = this.create();
        this.next = this.interval(dayFraction);
        const greed = Math.max(
          ...c.items.map((i) => this.s.prices[i.recipe] / fairPrice(this.s, recipe(i.recipe))),
        );
        if (greed > CONFIG.priceTolerance && this.rand() < (greed - CONFIG.priceTolerance) * 1.8)
          departed.push(this.leave(c, 'pricey'));
        else {
          this.queue.push(c);
          arrived.push(c);
        }
      } else this.next = 2;
    }
    return { arrived, departed };
  }

  wants(c: Customer, id: RecipeId) {
    return c.items.some((i) => i.recipe === id && i.got < i.qty);
  }

  serve(c: Customer, p: Pitha, cold: boolean): { ok: boolean; done?: Departure } {
    const item = c.items.find((i) => i.recipe === p.recipe && i.got < i.qty);
    if (!item) {
      c.patience -= 6;
      return { ok: false };
    }
    item.got++;
    c.served.push(p);
    if (cold) c.cold++;
    if (c.drizzle && !p.drizzled) c.missedDrizzle++;
    c.patience = Math.min(c.maxPatience, c.patience + 8);
    return c.items.every((i) => i.got >= i.qty)
      ? { ok: true, done: this.leave(c, 'served') }
      : { ok: true };
  }

  score(c: Customer): number {
    const n = c.served.length || 1;
    const quality = c.served.reduce((a, p) => a + p.quality, 0) / n;
    const wait = c.patience / c.maxPatience;
    let stars = 1 + quality * 2.4 + Math.min(1, wait * 1.6) * 1.6;
    stars -= (c.cold / n) * 1.2 + (c.missedDrizzle / n) * 1.2;
    const greed =
      c.items.reduce(
        (a, i) => a + this.s.prices[i.recipe] / fairPrice(this.s, recipe(i.recipe)),
        0,
      ) / c.items.length;
    stars -= (greed - 1) * 2.5;
    if (c.type.id === 'critic' && quality < 0.95) stars -= 0.8;
    return Math.max(1, Math.min(5, Math.round(stars)));
  }

  private leave(c: Customer, how: Departure['left']): Departure {
    this.queue = this.queue.filter((q) => q !== c);
    const s = this.s;
    const stars = how === 'served' ? this.score(c) : how === 'pricey' ? 2 : 1;
    let paid = 0,
      tip = 0;
    // Anything already handed over is paid for.
    for (const i of c.items) {
      if (!i.got) continue;
      const money = i.got * s.prices[i.recipe];
      paid += money;
      s.totals.byRecipe[i.recipe] ??= { sold: 0, revenue: 0 };
      const t = s.totals.byRecipe[i.recipe]!;
      t.sold += i.got;
      t.revenue += money;
      s.today.pithas += i.got;
      s.totals.pithas += i.got;
    }
    if (how === 'served') {
      tip =
        stars >= 4
          ? Math.round(paid * (c.type.tip + s.upgrades.decor * 0.04) * (stars === 5 ? 1 : 0.5))
          : 0;
      s.today.served++;
      s.totals.served++;
    } else s.today.lost++;
    s.money += paid + tip;
    s.today.revenue += paid;
    s.today.tips += tip;
    s.totals.revenue += paid + tip;
    s.today.stars.push(stars);
    const weight = c.type.special ? 0.25 : 0.12;
    s.reputation += (stars - s.reputation) * weight;

    const mood: Mood = stars >= 4 ? 'happy' : stars === 3 ? 'neutral' : 'angry';
    let text =
      how === 'pricey'
        ? 'Too expensive for me today!'
        : pick(stars >= 4 ? c.type.great : stars === 3 ? c.type.ok : c.type.bad, this.rand);
    if (how === 'served' && c.missedDrizzle) text += ' But where was my nolen gur?';
    else if (how === 'served' && c.cold) text += ' It had gone cold.';
    const review: Review = {
      name: `${c.name} (${c.type.title})`,
      stars,
      text,
      year: s.year,
      day: s.day,
    };
    s.reviews.unshift(review);
    s.reviews.length = Math.min(s.reviews.length, 20);
    return { customer: c, stars, mood, text, paid, tip, left: how };
  }

  clear(): Departure[] {
    return [...this.queue].map((c) => this.leave(c, 'angry'));
  }
}
