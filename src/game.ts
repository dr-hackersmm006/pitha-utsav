import { audio } from './audio/audio';
import { CONFIG } from './data/config';
import { recipe, type RecipeId } from './data/recipes';
import type { IngredientId } from './data/ingredients';
import type { StallScene } from './scene/StallScene';
import { CustomerDesk, REACTIONS, type Departure } from './systems/customers';
import { canStillCook, closeDay, priceOf } from './systems/economy';
import { Kitchen } from './systems/kitchen';
import { clearSave, load, newGame, save, type GameState } from './systems/state';
import { bindPointer, el, esc, layer, rupees, starRow, toast } from './ui/dom';
import { closeModal, modal, modalOpen } from './ui/modal';
import { PlayUI } from './ui/play';
import * as screens from './ui/screens';

/** Connects the game systems to the stage, the sound and the screens. */
export class Game {
  s!: GameState;
  kitchen!: Kitchen;
  desk!: CustomerDesk;
  time = 0;
  private open = false;
  private selected: number | null = null;
  private ui = new PlayUI();
  private last = performance.now();
  private sizzleIn = 0;

  constructor(private scene: StallScene) {
    bindPointer(this.ui.root, (a, arg) => this.tap(a, arg), (d, t) => this.drop(d, t));
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - this.last) / 1000);
      this.last = now;
      this.frame(dt);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && this.open && !modalOpen()) this.tap('pause', ''); });
    // Leaving the tab pauses a running day.
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.open && !modalOpen()) this.tap('pause', ''); });
  }

  // ---------- menus ----------

  mainMenu = () => {
    this.stop();
    const saved = load();
    modal('menu', `<div class="title"><span lang="bn">পিঠা উৎসব</span><h1>Pitha Utsav</h1><p>Run your own stall at the Bengali winter sweets festival</p></div>
      <div class="stack">${saved ? `<button class="btn primary big" data-do="cont">Continue · Year ${saved.year}, Day ${saved.day}</button>` : ''}
        <button class="btn ${saved ? '' : 'primary'} big" data-do="play">Play</button>
        <button class="btn" data-do="settings">Settings</button><button class="btn" data-do="how">How to play</button><button class="btn" data-do="credits">Credits</button></div>`, {
      cont: () => { this.begin(saved!); this.morning(); },
      play: () => screens.namingScreen((name) => screens.durationScreen((d) => {
        this.begin(newGame(name, d));
        screens.howToScreen(this.morning);
      }, this.mainMenu), this.mainMenu),
      settings: () => screens.settingsScreen(this.mainMenu),
      how: () => screens.howToScreen(this.mainMenu),
      credits: () => screens.creditsScreen(this.mainMenu),
    });
  };

  private begin(state: GameState) {
    this.s = state;
    this.kitchen = new Kitchen(state);
    this.desk = new CustomerDesk(state);
    this.time = 0;
  }

  private stop() {
    this.open = false;
    this.ui.show(false);
    this.scene.reset();
    this.ui.root.querySelector('.tickets')!.innerHTML = '';
    layer().querySelectorAll('.review').forEach((n) => n.remove());
  }

  /** Planning screen between days. The game is saved here. */
  morning = () => {
    this.stop();
    this.scene.setDecor(this.s.upgrades.decor);
    if (!canStillCook(this.s)) { this.gameOver('There is no money left and not enough ingredients for a single batch.'); return; }
    if (!save(this.s)) toast('Saving is unavailable in this browser.', 'bad');
    const changed = () => { this.scene.setDecor(this.s.upgrades.decor); save(this.s); };
    screens.morningScreen(this.s, {
      open: () => this.openStall(),
      market: () => screens.marketScreen(this.s, changed, this.morning),
      upgrades: () => screens.upgradeScreen(this.s, changed, this.morning),
      recipes: () => screens.recipeScreen(this.s, () => { changed(); this.morning(); }),
      books: () => screens.booksScreen(this.s, this.morning),
      menu: this.mainMenu,
    });
  };

  private openStall() {
    closeModal();
    this.kitchen = new Kitchen(this.s);
    this.desk = new CustomerDesk(this.s);
    this.time = 0;
    this.selected = null;
    this.open = true;
    this.ui.show(true);
    audio.play('bell');
  }

  private endDay() {
    this.desk.clear().forEach((d) => this.depart(d, true));
    this.kitchen.burners.forEach((_b, i) => this.kitchen.bin(i));
    this.kitchen.plates.forEach((p) => this.kitchen.binPlate(p.uid));
    this.stop();
    const res = closeDay(this.s);
    if (res.bankrupt) {
      this.gameOver(`The night's bills were more than you had. ${res.ledger.lost > res.ledger.served ? 'Too many customers left unserved.' : res.ledger.wasted > res.ledger.revenue * 0.25 ? 'Too much food was wasted.' : 'Sales did not cover your costs.'}`);
      return;
    }
    save(this.s);
    audio.play(res.profit >= 0 ? 'fanfare' : 'sad');
    screens.summaryScreen(this.s, res, this.morning);
  }

  private gameOver(reason: string) {
    this.stop();
    clearSave();
    audio.play('sad');
    screens.gameOverScreen(this.s, reason, () => {
      this.begin(newGame(this.s.cookName, this.s.duration));
      this.morning();
    }, this.mainMenu);
  }

  // ---------- per frame ----------

  private frame(dt: number) {
    if (!this.open) return;
    if (!modalOpen()) this.update(dt);
    if (this.open) this.ui.render({ s: this.s, kitchen: this.kitchen, desk: this.desk, time: this.time, selected: this.selected });
  }

  private update(dt: number) {
    this.time += dt;
    const k = this.kitchen.tick(dt);
    if (k.ready.length) audio.play('ready');
    if (k.burnt.length) { audio.play('burn'); this.scene.smoke(); this.scene.act('oops'); toast('Something is burning!', 'bad'); }
    if (k.stale) toast('A pitha went stale and was thrown away.', 'bad');
    if (this.kitchen.burners.some((b) => this.kitchen.onHeat(b)) && (this.sizzleIn -= dt) <= 0) {
      this.sizzleIn = 2.2;
      audio.play(this.kitchen.burners.some((b) => b.recipe && b.vessel !== 'tawa') ? 'steam' : 'sizzle');
    }

    const { arrived, departed } = this.desk.tick(dt, this.time / CONFIG.daySeconds, this.time < CONFIG.daySeconds);
    for (const c of arrived) {
      this.scene.arrive(c.uid, c.type.id, c.slot);
      audio.play('step');
      audio.say(c.line, c.type.voicePitch);
      if (c.type.special) toast(`Special guest: ${c.type.title}!`);
    }
    departed.forEach((d) => this.depart(d));

    for (const c of this.desk.queue) {
      const p = c.patience / c.maxPatience;
      this.scene.customerMood(c.uid, p > 0.5 ? 'happy' : p > 0.22 ? 'neutral' : 'angry');
    }
    const stressed = this.desk.queue.length >= 3 || this.desk.queue.some((c) => c.patience / c.maxPatience < 0.3);
    this.scene.setMood(stressed ? 'stressed' : 'happy');

    if (this.time >= CONFIG.daySeconds && (!this.desk.queue.length || this.time >= CONFIG.daySeconds + CONFIG.closingGraceSeconds)) this.endDay();
    else this.checkStranded();
  }

  /** Bankruptcy in the middle of a day: nothing to sell and no way to make more. */
  private checkStranded() {
    const k = this.kitchen;
    if (k.plates.length || k.tray.length || k.burners.some((b) => b.recipe) || canStillCook(this.s)) return;
    if (k.prep && (k.prep.added.length || k.prep.mix)) {
      const rest = [...k.missing(), ...recipe(k.prep.recipe).mixes.slice(k.prep.mix + 1).flatMap((m) => m.ingredients)];
      const cost = rest.filter((i) => this.s.stock[i] <= 0).reduce((a, i) => a + priceOf(this.s, i), 0);
      if (cost <= this.s.money) return;
    }
    this.gameOver('You ran out of both ingredients and money in the middle of the festival.');
  }

  private depart(d: Departure, closing = false) {
    const c = d.customer;
    if (d.left !== 'pricey') this.scene.leave(c.uid, d.mood);
    if (closing) return;
    audio.play(d.mood === 'happy' ? 'happy' : d.mood === 'angry' ? 'sad' : 'click');
    if (d.paid) audio.play('coin');
    audio.say(d.text, c.type.voicePitch);
    if (d.left === 'served') this.scene.act(d.stars >= 4 ? 'celebrate' : 'serve');
    else this.scene.act('oops');
    if (d.left === 'pricey') { toast(`${c.type.title}: “${d.text}”`, 'bad'); return; }
    layer().querySelectorAll('.review').forEach((n) => n.remove());
    const card = el(`review ${d.mood}`, `<div>${starRow(d.stars)} <b>${REACTIONS[d.stars - 1]}</b></div><p>“${esc(d.text)}”</p>
      <small>${c.name}${d.paid ? ` · paid ${rupees(d.paid)}${d.tip ? ` + ${rupees(d.tip)} tip` : ''}` : ''}</small>`, layer());
    setTimeout(() => card.remove(), 3600);
  }

  // ---------- player actions ----------

  private tap(action: string, arg: string) {
    if (!this.open) return;
    audio.unlock();
    const k = this.kitchen;
    const resume = () => { closeModal(); this.last = performance.now(); };
    switch (action) {
      case 'select':
        if (!k.select(arg as RecipeId)) toast('Finish or empty the bowl first.');
        else audio.play('click');
        break;
      case 'locked': toast(`${recipe(arg as RecipeId).name} unlocks after ${recipe(arg as RecipeId).unlockAt} served customers.`); break;
      case 'add': this.addIngredient(arg as IngredientId); break;
      case 'stir': this.stir(); break;
      case 'dump': k.discardPrep(); audio.play('click'); break;
      case 'pour':
        if (k.pour(Number(arg))) { audio.play('pour'); this.scene.act('cook'); }
        else { audio.play('error'); toast('That pan is busy. Wait for it to be free.'); }
        break;
      case 'cook': this.cookStep(Number(arg)); break;
      case 'plate': this.selected = this.selected === Number(arg) ? null : Number(arg); audio.play('click'); break;
      case 'drizzle':
        if (this.selected === null) toast('Select a pitha first.');
        else if (k.drizzle(this.selected)) { audio.play('pour'); this.scene.act('cook'); }
        else toast('No nolen gur left, or already drizzled.', 'bad');
        break;
      case 'bin':
        if (this.selected !== null) { k.binPlate(this.selected); this.selected = null; audio.play('error'); }
        break;
      case 'customer': this.serve(Number(arg), this.selected); break;
      case 'market': screens.marketScreen(this.s, () => {}, resume); break;
      case 'recipes': screens.recipeScreen(this.s, resume); break;
      case 'books': screens.booksScreen(this.s, resume); break;
      case 'upgrades':
        screens.upgradeScreen(this.s, () => {
          this.scene.setDecor(this.s.upgrades.decor);
          this.addBurners();
        }, resume);
        break;
      case 'pause': this.pause(); break;
    }
  }

  private pause() {
    screens.pauseScreen({
      resume: () => { closeModal(); this.last = performance.now(); },
      how: () => screens.howToScreen(() => this.pause()),
      settings: () => screens.settingsScreen(() => this.pause()),
      menu: this.mainMenu,
    });
  }

  /** New burners bought mid-day appear without disturbing food already cooking. */
  private addBurners() {
    const old = this.kitchen.burners;
    this.kitchen.syncBurners();
    for (const b of old.filter((x) => x.recipe)) {
      const i = this.kitchen.burners.findIndex((x) => x.vessel === b.vessel && !x.recipe);
      this.kitchen.burners[i] = b;
    }
  }

  private drop(drag: string, target: string) {
    if (!this.open || modalOpen()) return;
    const [kind, id] = drag.split('|');
    const [where, n] = target.split('|');
    if (kind === 'ing' && where === 'bowl') this.addIngredient(id as IngredientId);
    if (kind === 'batch' && where === 'burner') {
      if (this.kitchen.pour(Number(id), Number(n))) { audio.play('pour'); this.scene.act('cook'); }
      else toast('That pitha cannot cook there.');
    }
    if (kind === 'plate' && where === 'customer') this.serve(Number(n), Number(id));
  }

  private addIngredient(id: IngredientId) {
    const result = this.kitchen.add(id);
    if (result === 'added') { audio.play('mix'); this.scene.act('mix'); }
    else if (result === 'wrong') { audio.play('error'); this.scene.act('oops'); toast('Wrong ingredient! That one is wasted.', 'bad'); }
    else if (result === 'nostock') { audio.play('error'); toast('Out of stock. Visit the Market.', 'bad'); }
    else toast(this.kitchen.prep ? 'The bowl has everything. Tap it to mix.' : 'Pick a recipe first.');
  }

  private stir() {
    const result = this.kitchen.stir();
    if (result === 'none') return;
    if (result === 'trayfull') { toast('Cook a ready batch first.'); return; }
    audio.play('mix');
    this.scene.act('mix');
    if (result === 'batch') { audio.play('ready'); toast('Batch ready to cook!', 'good'); }
  }

  private cookStep(i: number) {
    const { result, r } = this.kitchen.act(i);
    if (result === 'none') return;
    if (result === 'binned') { audio.play('error'); this.scene.act('oops'); return; }
    if (result === 'platefull') { audio.play('error'); toast('The serving counter is full. Serve or bin something.', 'bad'); return; }
    audio.play(result === 'finish' ? 'mix' : 'sizzle');
    this.scene.act('cook');
    if (result === 'perfect') toast('Perfect timing!', 'good');
    else if (result === 'early') toast('A bit early: still soft.');
    else if (result === 'late') toast('A bit late: extra crisp.');
    if (r && !this.kitchen.burners[i].recipe) { audio.play('serve'); toast(`${r.name} is ready to serve.`, 'good'); }
  }

  private serve(uid: number, plateUid: number | null) {
    const c = this.desk.queue.find((x) => x.uid === uid);
    if (!c) return;
    const k = this.kitchen;
    let plate = k.plates.find((p) => p.uid === plateUid);
    if (!plate) {
      const fits = k.plates.filter((p) => this.desk.wants(c, p.recipe));
      plate = fits.find((p) => p.drizzled === c.drizzle);
      if (!plate) {
        toast(!fits.length ? 'You have nothing on this order yet.' : c.drizzle ? 'Select a pitha and drizzle it first.' : 'Select a pitha to serve.');
        return;
      }
    }
    const res = this.desk.serve(c, plate, k.isCold(plate));
    if (!res.ok) { audio.play('error'); this.scene.act('oops'); toast('That is not what they ordered!', 'bad'); return; }
    k.plates = k.plates.filter((p) => p !== plate);
    this.selected = null;
    audio.play('serve');
    this.scene.act('serve');
    if (res.done) this.depart(res.done);
  }
}
