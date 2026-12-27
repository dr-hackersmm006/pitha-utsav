import Phaser from 'phaser';
import { arm, type CookFace, cookBody, cookHead, customer, leg } from '../art/people';
import { backdrop, counter, lantern, puff, stall, visitor } from '../art/scenery';
import { uri } from '../art/svg';
import { CUSTOMERS, type Mood } from '../data/customers';

export const SLOT_X = [690, 850, 1010, 1170];
export type CookAction = 'mix' | 'cook' | 'serve' | 'celebrate' | 'oops';
const FACES: CookFace[] = ['happy', 'stressed', 'oops', 'celebrate'];
const MOODS: Mood[] = ['happy', 'neutral', 'angry'];
const COOK_X = 250;

interface Actor {
  box: Phaser.GameObjects.Container;
  body: Phaser.GameObjects.Image;
  legs: Phaser.GameObjects.Image[];
  type: string;
  walking: boolean;
  mood: Mood;
}

export class StallScene extends Phaser.Scene {
  private cook!: Phaser.GameObjects.Container;
  private head!: Phaser.GameObjects.Image;
  private arms: Phaser.GameObjects.Image[] = [];
  private stallImg!: Phaser.GameObjects.Image;
  private actors = new Map<number, Actor>();
  private mood: CookFace = 'happy';
  private busyUntil = 0;
  onReady?: () => void;

  constructor() {
    super('stall');
  }

  preload() {
    const add = (key: string, data: string) => this.load.svg(key, uri(data));
    add('backdrop', backdrop());
    add('counter', counter());
    for (let d = 0; d <= 3; d++) add(`stall${d}`, stall(d));
    add('cookBody', cookBody());
    for (const f of FACES) add(`cook-${f}`, cookHead(f));
    add('cookArm', arm('#1f8a4c', '#c78560'));
    add('leg-adult', leg('#3b3f5c'));
    for (const c of CUSTOMERS) {
      for (const m of MOODS) add(`${c.id}-${m}`, customer(c.look, m));
    }
    for (const [i, color] of ['#e63946', '#f4a261', '#2a9d8f', '#ffd166'].entries()) {
      add(`lantern${i}`, lantern(color));
    }
    add('visitorA', visitor('#3a2a52', false));
    add('visitorB', visitor('#46304f', true));
    add('puff', puff());
  }

  create() {
    this.add.image(0, 0, 'backdrop').setOrigin(0);
    // Passers-by behind the stall.
    for (let i = 0; i < 9; i++) {
      const v = this.add
        .image(Phaser.Math.Between(0, 1280), 312 + (i % 3) * 8, i % 2 ? 'visitorA' : 'visitorB')
        .setOrigin(0.5, 0.5)
        .setScale(0.8 + (i % 3) * 0.12)
        .setAlpha(0.85);
      const dir = i % 2 ? 1 : -1;
      v.setData('speed', dir * Phaser.Math.Between(12, 32));
      this.tweens.add({ targets: v, y: v.y - 5, duration: 380 + i * 30, yoyo: true, repeat: -1 });
      this.events.on('update', (_t: number, dt: number) => {
        v.x += (v.getData('speed') * dt) / 1000;
        if (v.x > 1320) v.x = -40;
        else if (v.x < -40) v.x = 1320;
      });
    }
    this.strings();

    this.stallImg = this.add.image(20, 70, 'stall0').setOrigin(0);
    const banner = this.add.container(330, 128);
    banner.add(this.add.rectangle(0, 0, 250, 46, 0xfff3dc).setStrokeStyle(4, 0xc92a35));
    banner.add(
      this.add
        .text(0, 0, 'পিঠা উৎসব · Pitha Utsav', {
          fontFamily: '"Baloo Da 2"',
          fontSize: '23px',
          color: '#a3202c',
          fontStyle: 'bold',
        })
        .setOrigin(0.5),
    );
    this.tweens.add({
      targets: banner,
      angle: { from: -1.2, to: 1.2 },
      duration: 2400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });

    const left = this.add.image(-52, 2, 'cookArm').setOrigin(0.5, 0.08);
    const right = this.add.image(52, 2, 'cookArm').setOrigin(0.5, 0.08).setFlipX(true);
    this.arms = [left, right];
    this.head = this.add.image(0, -96, 'cook-happy');
    this.cook = this.add.container(COOK_X, 340, [
      this.add.image(0, 0, 'cookBody'),
      this.head,
      left,
      right,
    ]);
    this.tweens.add({
      targets: this.head,
      y: -100,
      duration: 1100,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
    this.tweens.add({
      targets: this.cook,
      scaleY: 1.012,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
    this.rest();

    this.add.image(30, 376, 'counter').setOrigin(0).setDepth(5);
    // Clay stove with flickering fire and steam.
    this.add.ellipse(490, 372, 110, 26, 0x6b2d18).setDepth(6);
    const fire = this.add.ellipse(490, 368, 50, 18, 0xff9f1c).setDepth(7);
    this.tweens.add({
      targets: fire,
      scaleX: 1.3,
      scaleY: 0.7,
      alpha: 0.6,
      duration: 170,
      yoyo: true,
      repeat: -1,
    });
    this.add.ellipse(490, 356, 96, 20, 0x2b2b30).setDepth(8);
    this.time.addEvent({
      delay: 420,
      loop: true,
      callback: () => this.steam(490 + Phaser.Math.Between(-24, 24), 345),
    });
    // Winter mist.
    for (let i = 0; i < 6; i++) {
      const m = this.add
        .image(i * 240, 330 + (i % 2) * 40, 'puff')
        .setScale(7, 1.3)
        .setAlpha(0.09)
        .setDepth(2);
      this.tweens.add({
        targets: m,
        x: m.x + 140,
        duration: 7000 + i * 800,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
      });
    }
    this.onReady?.();
  }

  private strings() {
    const g = this.add.graphics().lineStyle(2, 0x1b1630, 1);
    for (let s = 0; s < 4; s++) {
      const x0 = s * 330 - 20;
      const pts = Array.from(
        { length: 12 },
        (_, i) => new Phaser.Math.Vector2(x0 + i * 30, 70 + Math.sin((i / 11) * Math.PI) * 34),
      );
      g.strokePoints(pts);
      pts.forEach((p, i) => {
        if (i % 2) return;
        const bulb = this.add.circle(p.x, p.y + 6, 5, [0xffd166, 0xff8fab, 0x90e0ef][(i + s) % 3]);
        this.tweens.add({
          targets: bulb,
          alpha: 0.35,
          duration: 500 + ((i * 97 + s * 53) % 600),
          yoyo: true,
          repeat: -1,
        });
      });
    }
    [650, 815, 980, 1145, 1250].forEach((x, i) => {
      const l = this.add
        .image(x, 78, `lantern${i % 4}`)
        .setOrigin(0.5, 0)
        .setScale(0.8);
      this.tweens.add({
        targets: l,
        angle: { from: -6, to: 6 },
        duration: 1700 + i * 190,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
      });
    });
  }

  steam(x: number, y: number, color = 0xffffff, scale = 0.5) {
    const p = this.add
      .image(x, y, 'puff')
      .setDepth(9)
      .setScale(scale * 0.5)
      .setAlpha(0.55)
      .setTint(color);
    this.tweens.add({
      targets: p,
      y: y - 80,
      x: x + Phaser.Math.Between(-20, 20),
      scale,
      alpha: 0,
      duration: 1500,
      onComplete: () => p.destroy(),
    });
  }

  smoke() {
    for (let i = 0; i < 6; i++)
      this.time.delayedCall(i * 110, () => this.steam(490, 350, 0x444444, 1.1));
  }

  setDecor(level: number) {
    this.stallImg?.setTexture(`stall${level}`);
  }

  private rest() {
    this.arms[0].setAngle(18);
    this.arms[1].setAngle(-18);
  }

  /** Persistent expression while nothing special is happening. */
  setMood(mood: CookFace) {
    this.mood = mood;
    if (this.time && this.time.now > this.busyUntil) this.head?.setTexture(`cook-${mood}`);
  }

  act(kind: CookAction) {
    if (!this.cook) return;
    this.tweens.killTweensOf(this.arms);
    this.rest();
    const dur = kind === 'celebrate' ? 1100 : 750;
    this.busyUntil = this.time.now + dur;
    const face: CookFace =
      kind === 'celebrate' || kind === 'serve' ? 'celebrate' : kind === 'oops' ? 'oops' : this.mood;
    this.head.setTexture(`cook-${face}`);
    const [l, r] = this.arms;
    const swing = (
      t: Phaser.GameObjects.Image,
      from: number,
      to: number,
      ms: number,
      n: number,
    ) => {
      t.setAngle(from);
      this.tweens.add({ targets: t, angle: to, duration: ms, yoyo: true, repeat: n });
    };
    if (kind === 'mix') {
      swing(l, -25, -65, 110, 2);
      swing(r, 25, 65, 110, 2);
    }
    if (kind === 'cook') swing(r, -30, -105, 180, 1);
    if (kind === 'serve') swing(r, -40, -95, 280, 0);
    if (kind === 'celebrate') {
      swing(l, 130, 165, 130, 3);
      swing(r, -130, -165, 130, 3);
      this.tweens.add({ targets: this.cook, y: 316, duration: 170, yoyo: true, repeat: 2 });
      this.sparkle(COOK_X, 220);
    }
    if (kind === 'oops') {
      swing(l, 100, 120, 80, 3);
      swing(r, -100, -120, 80, 3);
      this.tweens.add({
        targets: this.cook,
        x: COOK_X + 8,
        duration: 60,
        yoyo: true,
        repeat: 4,
        onComplete: () => this.cook.setX(COOK_X),
      });
    }
    this.time.delayedCall(dur, () => {
      if (this.time.now + 20 < this.busyUntil) return;
      this.head.setTexture(`cook-${this.mood}`);
      this.tweens.killTweensOf(this.arms);
      this.rest();
    });
  }

  sparkle(x: number, y: number) {
    for (let i = 0; i < 10; i++) {
      const s = this.add.star(x, y, 5, 4, 10, 0xffd166).setDepth(12);
      const a = (i / 10) * Math.PI * 2;
      this.tweens.add({
        targets: s,
        x: x + Math.cos(a) * 90,
        y: y + Math.sin(a) * 70,
        alpha: 0,
        angle: 180,
        duration: 800,
        onComplete: () => s.destroy(),
      });
    }
  }

  arrive(uid: number, typeId: string, slot: number) {
    const legs = [-20, 20].map((x) => this.add.image(x, -70, 'leg-adult').setOrigin(0.5, 0));
    const body = this.add.image(0, 0, `${typeId}-happy`).setOrigin(0.5, 1);
    body.y = -50;
    const scale = typeId === 'child' ? 0.74 : 0.9;
    const box = this.add
      .container(1360, 465, [...legs, body])
      .setScale(scale)
      .setDepth(6);
    const actor: Actor = { box, body, legs, type: typeId, walking: true, mood: 'happy' };
    this.actors.set(uid, actor);
    this.walk(actor, SLOT_X[slot]);
  }

  private walk(a: Actor, x: number, done?: () => void) {
    a.walking = true;
    const duration = Math.max(400, Math.abs(a.box.x - x) * 2.2);
    for (const [i, l] of a.legs.entries()) {
      this.tweens.add({
        targets: l,
        angle: { from: i ? 24 : -24, to: i ? -24 : 24 },
        duration: 190,
        yoyo: true,
        repeat: -1,
      });
    }
    const bob = this.tweens.add({ targets: a.body, y: -58, duration: 190, yoyo: true, repeat: -1 });
    this.tweens.add({
      targets: a.box,
      x,
      duration,
      onComplete: () => {
        bob.stop();
        this.tweens.killTweensOf(a.legs);
        for (const l of a.legs) l.setAngle(0);
        a.body.y = -50;
        a.walking = false;
        this.tweens.add({
          targets: a.body,
          scaleY: 1.018,
          duration: 900 + Math.random() * 400,
          yoyo: true,
          repeat: -1,
        });
        done?.();
      },
    });
  }

  customerMood(uid: number, mood: Mood) {
    const a = this.actors.get(uid);
    if (a && a.mood !== mood) {
      a.mood = mood;
      a.body.setTexture(`${a.type}-${mood}`);
    }
  }

  leave(uid: number, mood: Mood) {
    const a = this.actors.get(uid);
    if (!a) return;
    this.customerMood(uid, mood);
    this.actors.delete(uid);
    this.tweens.killTweensOf([a.box, a.body, ...a.legs]);
    const go = () =>
      this.walk(a, 1380, () => {
        this.tweens.killTweensOf(a.body);
        a.box.destroy();
      });
    if (mood === 'happy') {
      this.sparkle(a.box.x, 300);
      this.tweens.add({
        targets: a.box,
        y: 440,
        duration: 180,
        yoyo: true,
        repeat: 1,
        onComplete: go,
      });
    } else this.time.delayedCall(500, go);
  }

  reset() {
    for (const a of this.actors.values()) {
      this.tweens.killTweensOf([a.box, a.body, ...a.legs]);
      a.box.destroy();
    }
    this.actors.clear();
  }
}
