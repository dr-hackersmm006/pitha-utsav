import { CONFIG } from '../data/config';
import { INGREDIENTS } from '../data/ingredients';
import { RECIPES, recipe } from '../data/recipes';
import { SLOT_X } from '../scene/StallScene';
import type { Customer, CustomerDesk } from '../systems/customers';
import { dailyBills } from '../systems/economy';
import type { Kitchen } from '../systems/kitchen';
import type { GameState } from '../systems/state';
import { el, esc, layer, paint, rupees } from './dom';
import { food, ing } from './icons';

export interface View {
  s: GameState;
  kitchen: Kitchen;
  desk: CustomerDesk;
  time: number;
  selected: number | null;
}

const VESSEL = { tawa: 'Tawa', steamer: 'Steamer', handi: 'Milk pot' };

export class PlayUI {
  root = el(
    'play hidden',
    `
    <header class="hud"><div class="info"></div><nav><button data-act="market">Market</button><button data-act="recipes">Recipes</button><button data-act="books">Accounts</button><button data-act="upgrades">Upgrades</button><button data-act="pause" aria-label="Pause">II</button></nav></header>
    <div class="tickets"></div>
    <div class="coach"></div>
    <section class="panel prep"></section>
    <section class="panel stove"></section>
    <section class="panel serve" data-drop="counter"></section>`,
    layer(),
  );
  private q = (c: string) => this.root.querySelector<HTMLElement>(c)!;

  show(on: boolean) {
    this.root.classList.toggle('hidden', !on);
  }

  render(v: View) {
    this.hud(v);
    this.tickets(v);
    this.prep(v);
    this.stove(v);
    this.serve(v);
    paint(this.q('.coach'), this.hint(v));
  }

  private hud({ s, time }: View) {
    const f = Math.min(1, time / CONFIG.daySeconds);
    const hour = CONFIG.openingHour + f * (CONFIG.closingHour - CONFIG.openingHour);
    const clock = `${Math.floor(hour)}:${String(Math.floor((hour % 1) * 6) * 10).padStart(2, '0')}`;
    const rush = CONFIG.rushes.find((r) => f >= r.from && f <= r.to);
    paint(
      this.q('.info'),
      `
      <div class="who"><b>${esc(s.cookName)}</b><small>Year ${s.year} · Day ${s.day}/${s.duration}</small></div>
      <div class="clock"><small>${f >= 1 ? 'Closing: finish your orders' : `${clock} ${rush ? `· <em>${rush.name}!</em>` : ''}`}</small>
        <div class="track">${CONFIG.rushes.map((r) => `<i style="left:${r.from * 100}%;width:${(r.to - r.from) * 100}%"></i>`).join('')}<span style="width:${Math.floor(f * 200) / 2}%"></span></div></div>
      <div class="money"><b>${rupees(s.money)}</b><small>bills ${rupees(dailyBills(s).total)}</small></div>
      <div class="rep"><b>${s.reputation.toFixed(1)} ★</b><small>reputation</small></div>`,
    );
  }

  private ticket(c: Customer) {
    return `<b class="name">${c.name}</b><small class="role">${c.type.title}</small>
      <div class="order">${c.items.map((i) => `<span class="${i.got >= i.qty ? 'done' : ''}">${food(i.recipe)}<em>${i.got}/${i.qty}</em></span>`).join('')}</div>
      <div class="want">${c.items.map((i) => recipe(i.recipe).name).join(' + ')}</div>
      ${c.drizzle ? '<div class="special">+ nolen gur drizzle</div>' : ''}
      <div class="say">“${c.line}”</div>
      <div class="patience"><span></span></div>`;
  }

  private tickets({ desk }: View) {
    const host = this.q('.tickets');
    const live = new Set(desk.queue.map((c) => String(c.uid)));
    host.querySelectorAll<HTMLElement>('.ticket').forEach((t) => {
      if (!live.has(t.dataset.uid!)) t.remove();
    });
    for (const c of desk.queue) {
      let t = host.querySelector<HTMLElement>(`[data-uid="${c.uid}"]`);
      if (!t) {
        t = el('ticket', '', host);
        t.dataset.uid = String(c.uid);
        t.dataset.act = `customer:${c.uid}`;
        t.dataset.drop = `customer|${c.uid}`;
        t.tabIndex = 0;
        t.style.left = `${SLOT_X[c.slot] - 77}px`;
        if (c.type.special) t.classList.add('special-guest');
      }
      paint(t, this.ticket(c));
      const p = Math.max(0, c.patience / c.maxPatience);
      const bar = t.querySelector<HTMLElement>('.patience span')!;
      bar.style.width = `${p * 100}%`;
      bar.style.background = p > 0.55 ? '#2a9d4b' : p > 0.25 ? '#f4a21f' : '#d7263d';
    }
  }

  private prep({ s, kitchen }: View) {
    const p = kitchen.prep;
    const r = p && recipe(p.recipe);
    const tabs = RECIPES.map((x) => {
      const locked = s.totals.served < x.unlockAt;
      return `<button class="rtab ${p?.recipe === x.id ? 'on' : ''}" data-act="${locked ? 'locked' : 'select'}:${x.id}" title="${x.name}" ${locked ? 'data-locked' : ''}>${food(x.id)}<small>${locked ? `serve ${x.unlockAt}` : x.name.replace(' Pitha', '')}</small></button>`;
    }).join('');
    let bowl = '<div class="bowl idle">Pick a recipe</div>';
    if (p && r) {
      const mix = r.mixes[p.mix];
      const got = [...p.added];
      const slots = mix.ingredients
        .map((i) => {
          const k = got.indexOf(i);
          if (k >= 0) got.splice(k, 1);
          return `<span class="${k >= 0 ? 'in' : ''}">${ing(i)}</span>`;
        })
        .join('');
      const ready = !kitchen.missing().length;
      bowl = `<button class="bowl ${ready ? 'ready' : ''}" data-act="stir" data-drop="bowl"><b>${mix.name}${r.mixes.length > 1 ? ` ${p.mix + 1}/${r.mixes.length}` : ''}</b><div class="slots">${slots}</div>
        <small>${ready ? `Tap to ${mix.verb.toLowerCase()} ${p.stirs}/${mix.stirs}` : 'Add the ingredients'}</small></button>`;
    }
    const shelf = INGREDIENTS.map((i) => {
      const needed = kitchen.missing().includes(i.id);
      return `<button class="item ${needed ? 'need' : ''} ${s.stock[i.id] <= i.lowAt ? 'low' : ''}" data-act="add:${i.id}" data-drag="ing|${i.id}">${ing(i.id)}<em>${s.stock[i.id]}</em><small>${i.shortName}</small></button>`;
    }).join('');
    const tray = [0, 1]
      .map((n) => {
        const id = kitchen.tray[n];
        return id
          ? `<button class="batch" data-act="pour:${n}" data-drag="batch|${n}">${food(id, 0)}<small>Cook ${recipe(id).name}</small></button>`
          : '<div class="batch empty">empty</div>';
      })
      .join('');
    paint(
      this.q('.prep'),
      `<h4>1 · Prepare</h4><div class="rtabs">${tabs}</div><div class="work">${bowl}<div class="shelf">${shelf}</div></div>
      <div class="tray"><span>Ready batches</span>${tray}${p && (p.added.length || p.mix) ? '<button class="dump" data-act="dump">Empty bowl</button>' : ''}</div>`,
    );
  }

  private stove({ s, kitchen }: View) {
    const host = this.q('.stove');
    const handi = RECIPES.some((r) => r.vessel === 'handi' && s.totals.served >= r.unlockAt);
    const cards = kitchen.burners
      .map((b, i) => {
        if (b.vessel === 'handi' && !handi) return '';
        if (!b.recipe)
          return `<div class="burner" data-drop="burner|${i}"><b>${VESSEL[b.vessel]}</b><div class="ring ${b.vessel}"></div><small class="free">free</small></div>`;
        const r = recipe(b.recipe);
        const hot = kitchen.onHeat(b);
        const q = kitchen.timing(b);
        const label = hot ? r.stages[b.stage].action : r.finish[b.finishStep];
        const status = !hot
          ? 'Off the heat'
          : {
              cooking: r.stages[b.stage].label,
              early: 'Almost…',
              perfect: 'NOW!',
              late: 'Hurry!',
              burnt: 'Burnt!',
            }[q];
        const burnt = hot && q === 'burnt';
        return `<div class="burner ${hot ? q : 'done'}" data-i="${i}" data-drop="burner|${i}"><b>${VESSEL[b.vessel]}</b>
        <div class="ring ${b.vessel}">${food(b.recipe, burnt ? 2 : b.stage > 0 || q === 'perfect' || q === 'late' ? 1 : 0)}</div>
        <small>${status}</small>
        <button class="act" data-act="cook:${i}" ${hot && q === 'cooking' ? 'aria-disabled="true"' : ''}>${burnt ? 'Throw away' : label}</button></div>`;
      })
      .join('');
    paint(host, `<h4>2 · Cook</h4><div class="burners">${cards}</div>`);
    host.querySelectorAll<HTMLElement>('.burner[data-i]').forEach((node) => {
      const b = kitchen.burners[Number(node.dataset.i)];
      const ring = node.querySelector<HTMLElement>('.ring')!;
      if (!b.recipe || !kitchen.onHeat(b)) {
        ring.style.background = '#2a9d4b';
        return;
      }
      const g = kitchen.ring(b);
      const zone = (d: number) => `${Math.round(d * 360)}deg`;
      ring.style.background = `conic-gradient(from 0deg, transparent ${zone(g.now)}, #fff3dccc 0), conic-gradient(#f4a21f ${zone(g.greenFrom)}, #2a9d4b 0 ${zone(g.greenTo)}, #d7263d 0)`;
    });
  }

  private serve({ s, kitchen, selected }: View) {
    const plates = Array.from({ length: kitchen.plateLimit }, (_, n) => {
      const p = kitchen.plates[n];
      if (!p) return '<div class="plate empty"></div>';
      const cold = kitchen.isCold(p);
      return `<button class="plate ${selected === p.uid ? 'on' : ''} ${cold ? 'cold' : ''}" data-act="plate:${p.uid}" data-drag="plate|${p.uid}" title="${recipe(p.recipe).name}">${food(p.recipe, 1, p.drizzled)}<small>${cold ? 'cold' : p.quality >= 0.95 ? 'perfect' : p.quality >= 0.6 ? 'good' : 'soft'}</small></button>`;
    }).join('');
    paint(
      this.q('.serve'),
      `<h4>3 · Serve</h4><div class="plates">${plates}</div>
      <div class="tools"><button data-act="drizzle" ${selected === null ? 'aria-disabled="true"' : ''}>Drizzle gur (${s.stock.nolenGur})</button><button data-act="bin" ${selected === null ? 'aria-disabled="true"' : ''}>Bin</button></div>`,
    );
  }

  private hint({ s, kitchen, desk, time }: View): string {
    if (s.totals.served >= 4) return '';
    const burning = kitchen.burners.find(
      (b) => kitchen.onHeat(b) && ['perfect', 'late'].includes(kitchen.timing(b)),
    );
    if (burning) return 'The ring is green: press the button under the pan now!';
    if (kitchen.burners.some((b) => b.recipe && !kitchen.onHeat(b)))
      return 'Finish it: press the button under the pitha.';
    if (kitchen.burners.some((b) => kitchen.onHeat(b)))
      return 'Watch the ring. It turns green when the pitha is ready.';
    if (kitchen.plates.length && desk.queue.length)
      return 'Drag a pitha onto a ticket, or tap the ticket, to serve.';
    if (kitchen.tray.length) return 'Tap your ready batch to put it on the fire.';
    if (
      kitchen.prep &&
      kitchen.prep.added.length + kitchen.prep.mix > 0 &&
      !kitchen.missing().length
    )
      return 'Tap the bowl to mix.';
    if (kitchen.prep) return 'Tap (or drag) the glowing ingredients into the bowl.';
    return time < 4
      ? 'Your first customer is on the way. Pick a recipe on the left.'
      : 'Pick a recipe on the left to begin.';
  }
}
