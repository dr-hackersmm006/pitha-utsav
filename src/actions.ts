import { audio } from './audio/audio';
import type { IngredientId } from './data/ingredients';
import { type RecipeId, recipe } from './data/recipes';
import type { StallScene } from './scene/StallScene';
import type { CustomerDesk, Departure } from './systems/customers';
import type { Kitchen } from './systems/kitchen';
import type { GameState } from './systems/state';
import { toast } from './ui/dom';
import * as screens from './ui/screens';

/** What the player actions need from the running game. */
export interface ActionHost {
  readonly s: GameState;
  readonly kitchen: Kitchen;
  readonly desk: CustomerDesk;
  readonly scene: StallScene;
  depart(departure: Departure): void;
  resume(): void;
  pause(): void;
}

/** Turns taps and drags on the play screen into game moves, with sound and animation. */
export class PlayerActions {
  /** The finished pitha picked up for serving, drizzling or binning. */
  selected: number | null = null;

  constructor(private host: ActionHost) {}

  tap(action: string, arg: string) {
    audio.unlock();
    const k = this.host.kitchen;
    switch (action) {
      case 'select':
        if (!k.select(arg as RecipeId)) toast('Finish or empty the bowl first.');
        else audio.play('click');
        break;
      case 'locked':
        toast(
          `${recipe(arg as RecipeId).name} unlocks after ${recipe(arg as RecipeId).unlockAt} served customers.`,
        );
        break;
      case 'add':
        this.addIngredient(arg as IngredientId);
        break;
      case 'stir':
        this.stir();
        break;
      case 'dump':
        k.discardPrep();
        audio.play('click');
        break;
      case 'pour':
        if (k.pour(Number(arg))) {
          audio.play('pour');
          this.host.scene.act('cook');
        } else {
          audio.play('error');
          toast('That pan is busy. Wait for it to be free.');
        }
        break;
      case 'cook':
        this.cookStep(Number(arg));
        break;
      case 'plate':
        this.selected = this.selected === Number(arg) ? null : Number(arg);
        audio.play('click');
        break;
      case 'drizzle':
        if (this.selected === null) toast('Select a pitha first.');
        else if (k.drizzle(this.selected)) {
          audio.play('pour');
          this.host.scene.act('cook');
        } else toast('No nolen gur left, or already drizzled.', 'bad');
        break;
      case 'bin':
        if (this.selected !== null) {
          k.binPlate(this.selected);
          this.selected = null;
          audio.play('error');
        }
        break;
      case 'customer':
        this.serve(Number(arg), this.selected);
        break;
      case 'market':
        screens.marketScreen(this.host.s, () => {}, this.host.resume);
        break;
      case 'recipes':
        screens.recipeScreen(this.host.s, this.host.resume);
        break;
      case 'books':
        screens.booksScreen(this.host.s, this.host.resume);
        break;
      case 'upgrades':
        screens.upgradeScreen(
          this.host.s,
          () => {
            this.host.scene.setDecor(this.host.s.upgrades.decor);
            this.addBurners();
          },
          this.host.resume,
        );
        break;
      case 'pause':
        this.host.pause();
        break;
    }
  }

  /** New burners bought mid-day appear without disturbing food already cooking. */
  private addBurners() {
    const old = this.host.kitchen.burners;
    this.host.kitchen.syncBurners();
    for (const b of old.filter((x) => x.recipe)) {
      const i = this.host.kitchen.burners.findIndex((x) => x.vessel === b.vessel && !x.recipe);
      this.host.kitchen.burners[i] = b;
    }
  }

  drop(drag: string, target: string) {
    const [kind, id] = drag.split('|');
    const [where, n] = target.split('|');
    if (kind === 'ing' && where === 'bowl') this.addIngredient(id as IngredientId);
    if (kind === 'batch' && where === 'burner') {
      if (this.host.kitchen.pour(Number(id), Number(n))) {
        audio.play('pour');
        this.host.scene.act('cook');
      } else toast('That pitha cannot cook there.');
    }
    if (kind === 'plate' && where === 'customer') this.serve(Number(n), Number(id));
  }

  private addIngredient(id: IngredientId) {
    const result = this.host.kitchen.add(id);
    if (result === 'added') {
      audio.play('mix');
      this.host.scene.act('mix');
    } else if (result === 'wrong') {
      audio.play('error');
      this.host.scene.act('oops');
      toast('Wrong ingredient! That one is wasted.', 'bad');
    } else if (result === 'nostock') {
      audio.play('error');
      toast('Out of stock. Visit the Market.', 'bad');
    } else
      toast(
        this.host.kitchen.prep ? 'The bowl has everything. Tap it to mix.' : 'Pick a recipe first.',
      );
  }

  private stir() {
    const result = this.host.kitchen.stir();
    if (result === 'none') return;
    if (result === 'trayfull') {
      toast('Cook a ready batch first.');
      return;
    }
    audio.play('mix');
    this.host.scene.act('mix');
    if (result === 'batch') {
      audio.play('ready');
      toast('Batch ready to cook!', 'good');
    }
  }

  private cookStep(i: number) {
    const { result, r } = this.host.kitchen.act(i);
    if (result === 'none') return;
    if (result === 'binned') {
      audio.play('error');
      this.host.scene.act('oops');
      return;
    }
    if (result === 'platefull') {
      audio.play('error');
      toast('The serving counter is full. Serve or bin something.', 'bad');
      return;
    }
    audio.play(result === 'finish' ? 'mix' : 'sizzle');
    this.host.scene.act('cook');
    if (result === 'perfect') toast('Perfect timing!', 'good');
    else if (result === 'early') toast('A bit early: still soft.');
    else if (result === 'late') toast('A bit late: extra crisp.');
    if (r && !this.host.kitchen.burners[i].recipe) {
      audio.play('serve');
      toast(`${r.name} is ready to serve.`, 'good');
    }
  }

  private serve(uid: number, plateUid: number | null) {
    const c = this.host.desk.queue.find((x) => x.uid === uid);
    if (!c) return;
    const k = this.host.kitchen;
    let plate = k.plates.find((p) => p.uid === plateUid);
    if (!plate) {
      const fits = k.plates.filter((p) => this.host.desk.wants(c, p.recipe));
      plate = fits.find((p) => p.drizzled === c.drizzle);
      if (!plate) {
        toast(
          !fits.length
            ? 'You have nothing on this order yet.'
            : c.drizzle
              ? 'Select a pitha and drizzle it first.'
              : 'Select a pitha to serve.',
        );
        return;
      }
    }
    const res = this.host.desk.serve(c, plate, k.isCold(plate));
    if (!res.ok) {
      audio.play('error');
      this.host.scene.act('oops');
      toast('That is not what they ordered!', 'bad');
      return;
    }
    k.plates = k.plates.filter((p) => p !== plate);
    this.selected = null;
    audio.play('serve');
    this.host.scene.act('serve');
    if (res.done) this.host.depart(res.done);
  }
}
