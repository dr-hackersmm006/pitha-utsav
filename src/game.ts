import { PlayerActions } from './actions';
import { audio } from './audio/audio';
import { CONFIG } from './data/config';
import { recipe } from './data/recipes';
import type { StallScene } from './scene/StallScene';
import { CustomerDesk, type Departure, REACTIONS } from './systems/customers';
import { canStillCook, closeDay, priceOf } from './systems/economy';
import { Kitchen } from './systems/kitchen';
import { clearSave, type GameState, type Ledger, load, newGame, save } from './systems/state';
import { bindPointer, el, esc, layer, rupees, starRow, toast } from './ui/dom';
import { closeModal, modal, modalOpen } from './ui/modal';
import { PlayUI } from './ui/play';
import * as screens from './ui/screens';

/** Seconds between cooking sound effects. */
const SIZZLE_INTERVAL = 2.2;

/** The most likely reason the stall ran out of money, for the game-over screen. */
function bankruptcyCause(ledger: Ledger) {
  if (ledger.lost > ledger.served) return 'Too many customers left unserved.';
  if (ledger.wasted > ledger.revenue * 0.25) return 'Too much food was wasted.';
  return 'Sales did not cover your costs.';
}

/** Connects the game systems to the stage, the sound and the screens. */
export class Game {
  s!: GameState;
  kitchen!: Kitchen;
  desk!: CustomerDesk;
  time = 0;
  private open = false;
  private actions: PlayerActions;
  private ui = new PlayUI();
  private last = performance.now();
  private sizzleIn = 0;

  constructor(readonly scene: StallScene) {
    this.actions = new PlayerActions(this);
    bindPointer(
      this.ui.root,
      (action, arg) => {
        if (this.open) this.actions.tap(action, arg);
      },
      (drag, target) => {
        if (this.open && !modalOpen()) this.actions.drop(drag, target);
      },
    );
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - this.last) / 1000);
      this.last = now;
      this.frame(dt);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.open && !modalOpen()) this.pause();
    });
    // Leaving the tab pauses a running day.
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.open && !modalOpen()) this.pause();
    });
  }

  // ---------- menus ----------

  mainMenu = () => {
    this.stop();
    const saved = load();
    modal(
      'menu',
      `<div class="title"><span lang="bn">পিঠা উৎসব</span><h1>Pitha Utsav</h1><p>Run your own stall at the Bengali winter sweets festival</p></div>
      <div class="stack">${saved ? `<button class="btn primary big" data-do="cont">Continue · Year ${saved.year}, Day ${saved.day}</button>` : ''}
        <button class="btn ${saved ? '' : 'primary'} big" data-do="play">Play</button>
        <button class="btn" data-do="settings">Settings</button><button class="btn" data-do="how">How to play</button><button class="btn" data-do="credits">Credits</button></div>`,
      {
        cont: () => {
          this.begin(saved!);
          this.morning();
        },
        play: () =>
          screens.namingScreen(
            (name) =>
              screens.durationScreen((d) => {
                this.begin(newGame(name, d));
                screens.howToScreen(this.morning);
              }, this.mainMenu),
            this.mainMenu,
          ),
        settings: () => screens.settingsScreen(this.mainMenu),
        how: () => screens.howToScreen(this.mainMenu),
        credits: () => screens.creditsScreen(this.mainMenu),
      },
    );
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
    layer()
      .querySelectorAll('.review')
      .forEach((n) => {
        n.remove();
      });
  }

  /** Planning screen between days. The game is saved here. */
  morning = () => {
    this.stop();
    this.scene.setDecor(this.s.upgrades.decor);
    if (!canStillCook(this.s)) {
      this.gameOver('There is no money left and not enough ingredients for a single batch.');
      return;
    }
    if (!save(this.s)) toast('Saving is unavailable in this browser.', 'bad');
    const changed = () => {
      this.scene.setDecor(this.s.upgrades.decor);
      save(this.s);
    };
    screens.morningScreen(this.s, {
      open: () => this.openStall(),
      market: () => screens.marketScreen(this.s, changed, this.morning),
      upgrades: () => screens.upgradeScreen(this.s, changed, this.morning),
      recipes: () =>
        screens.recipeScreen(this.s, () => {
          changed();
          this.morning();
        }),
      books: () => screens.booksScreen(this.s, this.morning),
      menu: this.mainMenu,
    });
  };

  private openStall() {
    closeModal();
    this.kitchen = new Kitchen(this.s);
    this.desk = new CustomerDesk(this.s);
    this.time = 0;
    this.actions.selected = null;
    this.open = true;
    this.ui.show(true);
    audio.play('bell');
  }

  private endDay() {
    for (const d of this.desk.clear()) this.depart(d, true);
    for (let i = 0; i < this.kitchen.burners.length; i++) this.kitchen.bin(i);
    for (const p of this.kitchen.plates) this.kitchen.binPlate(p.uid);
    this.stop();
    const res = closeDay(this.s);
    if (res.bankrupt) {
      this.gameOver(`The night's bills were more than you had. ${bankruptcyCause(res.ledger)}`);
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
    screens.gameOverScreen(
      this.s,
      reason,
      () => {
        this.begin(newGame(this.s.cookName, this.s.duration));
        this.morning();
      },
      this.mainMenu,
    );
  }

  // ---------- per frame ----------

  private frame(dt: number) {
    if (!this.open) return;
    if (!modalOpen()) this.update(dt);
    if (this.open)
      this.ui.render({
        s: this.s,
        kitchen: this.kitchen,
        desk: this.desk,
        time: this.time,
        selected: this.actions.selected,
      });
  }

  private update(dt: number) {
    this.time += dt;
    const k = this.kitchen.tick(dt);
    if (k.ready.length) audio.play('ready');
    if (k.burnt.length) {
      audio.play('burn');
      this.scene.smoke();
      this.scene.act('oops');
      toast('Something is burning!', 'bad');
    }
    if (k.stale) toast('A pitha went stale and was thrown away.', 'bad');
    this.playCookingSounds(dt);
    this.updateGuests(dt);
    this.updateMoods();
    this.checkDayEnd();
  }

  private playCookingSounds(dt: number) {
    if (!this.kitchen.burners.some((b) => this.kitchen.onHeat(b))) return;
    this.sizzleIn -= dt;
    if (this.sizzleIn <= 0) {
      this.sizzleIn = SIZZLE_INTERVAL;
      audio.play(
        this.kitchen.burners.some((b) => b.recipe && b.vessel !== 'tawa') ? 'steam' : 'sizzle',
      );
    }
  }

  private updateGuests(dt: number) {
    const { arrived, departed } = this.desk.tick(
      dt,
      this.time / CONFIG.daySeconds,
      this.time < CONFIG.daySeconds,
    );
    for (const c of arrived) {
      this.scene.arrive(c.uid, c.type.id, c.slot);
      audio.play('step');
      audio.say(c.line, c.type.voicePitch);
      if (c.type.special) toast(`Special guest: ${c.type.title}!`);
    }
    for (const d of departed) this.depart(d);
  }

  private updateMoods() {
    for (const c of this.desk.queue) {
      const p = c.patience / c.maxPatience;
      this.scene.customerMood(c.uid, p > 0.5 ? 'happy' : p > 0.22 ? 'neutral' : 'angry');
    }
    const stressed =
      this.desk.queue.length >= 3 || this.desk.queue.some((c) => c.patience / c.maxPatience < 0.3);
    this.scene.setMood(stressed ? 'stressed' : 'happy');
  }

  private checkDayEnd() {
    if (
      this.time >= CONFIG.daySeconds &&
      (!this.desk.queue.length || this.time >= CONFIG.daySeconds + CONFIG.closingGraceSeconds)
    )
      this.endDay();
    else this.checkStranded();
  }

  /** Bankruptcy in the middle of a day: nothing to sell and no way to make more. */
  private checkStranded() {
    const k = this.kitchen;
    if (k.plates.length || k.tray.length || k.burners.some((b) => b.recipe) || canStillCook(this.s))
      return;
    if (k.prep && (k.prep.added.length || k.prep.mix)) {
      const rest = [
        ...k.missing(),
        ...recipe(k.prep.recipe)
          .mixes.slice(k.prep.mix + 1)
          .flatMap((m) => m.ingredients),
      ];
      const cost = rest
        .filter((i) => this.s.stock[i] <= 0)
        .reduce((a, i) => a + priceOf(this.s, i), 0);
      if (cost <= this.s.money) return;
    }
    this.gameOver('You ran out of both ingredients and money in the middle of the festival.');
  }

  depart(d: Departure, closing = false) {
    const c = d.customer;
    if (d.left !== 'pricey') this.scene.leave(c.uid, d.mood);
    if (closing) return;
    audio.play(d.mood === 'happy' ? 'happy' : d.mood === 'angry' ? 'sad' : 'click');
    if (d.paid) audio.play('coin');
    audio.say(d.text, c.type.voicePitch);
    if (d.left === 'served') this.scene.act(d.stars >= 4 ? 'celebrate' : 'serve');
    else this.scene.act('oops');
    if (d.left === 'pricey') {
      toast(`${c.type.title}: “${d.text}”`, 'bad');
      return;
    }
    layer()
      .querySelectorAll('.review')
      .forEach((n) => {
        n.remove();
      });
    const card = el(
      `review ${d.mood}`,
      `<div>${starRow(d.stars)} <b>${REACTIONS[d.stars - 1]}</b></div><p>“${esc(d.text)}”</p>
      <small>${c.name}${d.paid ? ` · paid ${rupees(d.paid)}${d.tip ? ` + ${rupees(d.tip)} tip` : ''}` : ''}</small>`,
      layer(),
    );
    setTimeout(() => card.remove(), 3600);
  }

  // ---------- pausing ----------

  resume = () => {
    closeModal();
    this.last = performance.now();
  };

  pause = () => {
    screens.pauseScreen({
      resume: this.resume,
      how: () => screens.howToScreen(this.pause),
      settings: () => screens.settingsScreen(this.pause),
      menu: this.mainMenu,
    });
  };
}
