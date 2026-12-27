import { audio } from '../audio/audio';
import { CONFIG } from '../data/config';
import { INGREDIENTS, ingredient, type IngredientId } from '../data/ingredients';
import { RECIPES, recipe, type RecipeId } from '../data/recipes';
import { UPGRADES, type UpgradeId } from '../data/upgrades';
import { REACTIONS } from '../systems/customers';
import {
  bestRecipe, buy, buyUpgrade, costPerBatch, dailyBills, fairPrice, operatingProfit, priceOf,
  restockAll, totalProfit, unlocked, yearPermit, type DayResult,
} from '../systems/economy';
import type { GameState, Ledger } from '../systems/state';
import { esc, rupees, starRow, toast } from './dom';
import { food, ing } from './icons';
import { modal } from './modal';

const back = (label = 'Back') => `<button class="btn" data-do="back">${label}</button>`;

export function settingsScreen(done: () => void) {
  const s = audio.settings;
  const m = modal('small', `<h2>Settings</h2>
    <label>Music volume <input type="range" id="music" min="0" max="100" value="${s.music * 100}"></label>
    <label>Sound effects <input type="range" id="sfx" min="0" max="100" value="${s.sfx * 100}"></label>
    <label class="row">Customer voices <button class="btn" data-do="voice">${s.voice ? 'On' : 'Off'}</button></label>
    <div class="actions"><button class="btn" data-do="full">Full screen</button>${back('Done')}</div>`, {
    voice: (_a, n) => { s.voice = !s.voice; n.textContent = s.voice ? 'On' : 'Off'; audio.apply(); },
    full: () => {
      const req = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
      req?.catch(() => toast('Full screen is not available on this browser.'));
    },
    back: done,
  });
  m.addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.id === 'music' || t.id === 'sfx') { s[t.id] = Number(t.value) / 100; audio.apply(); }
  });
}

export function creditsScreen(done: () => void) {
  modal('medium', `<h2>Credits</h2>
    <p><b>Pitha Utsav</b> was made for the SRM University-AP Unstop Igniters Club festival game challenge, December 2026.</p>
    <ul>
      <li>Characters, food, scenery and icons: original vector art drawn in code for this game.</li>
      <li>Music and sound effects: original, synthesised live with the Web Audio API.</li>
      <li>Customer voices: your browser's built-in speech synthesis.</li>
      <li>Font: Baloo Da 2 by Ek Type, SIL Open Font License 1.1.</li>
      <li>Engine: Phaser 3 (MIT). Built with TypeScript and Vite.</li>
      <li>Built with the help of the Claude AI assistant.</li>
      <p><b>Game Creator &amp; Developer:</b> Sagnik Mridha (aka. dr.hackersmm006)</p>
    </ul>
    <div class="actions">${back()}</div>`, { back: done });
}

export function howToScreen(done: () => void) {
  modal('medium', `<h2>How to run your stall</h2>
    <p><b>Pitha</b> are Bengali rice-based delicacies, cooked at winter festivals with <b>gur</b> (jaggery) and <b>narkel</b> (coconut).</p>
    <ol>
      <li><b>Prepare:</b> pick a recipe, tap or drag its ingredients into the bowl, then tap the bowl to mix.</li>
      <li><b>Cook:</b> tap the ready batch to put it on the fire. Act when the ring turns <b class="green">green</b>. Too long and it burns.</li>
      <li><b>Serve:</b> drag a pitha onto a customer's ticket, or just tap the ticket.</li>
      <li><b>Extra:</b> if a ticket asks for <b>nolen gur</b>, select the pitha and press Drizzle before serving.</li>
      <li><b>Survive:</b> rent and bills are charged every night. If your money drops below zero, the stall closes for good.</li>
    </ol>
    <div class="actions">${back('Got it')}</div>`, { back: done });
}

export function namingScreen(next: (name: string) => void, cancel: () => void) {
  const m = modal('small', `<h2>What is your name, cook?</h2>
    <p>She runs the stall by herself, in her green saree with a red border.</p>
    <input id="name" type="text" maxlength="14" placeholder="Mitali" autocomplete="off" aria-label="Character name">
    <div class="actions">${back()}<button class="btn primary" data-do="ok">Continue</button></div>`, {
    back: cancel,
    ok: () => next((m.querySelector<HTMLInputElement>('#name')!.value.trim() || 'Mitali').slice(0, 14)),
  });
  const input = m.querySelector<HTMLInputElement>('#name')!;
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') next((input.value.trim() || 'Mitali').slice(0, 14)); });
  input.focus();
}

export function durationScreen(next: (d: 1 | 7) => void, cancel: () => void) {
  modal('medium', `<h2>How long is this year's Pitha Utsav?</h2>
    <div class="choices">
      <button class="choice" data-do="d:1"><big>1 day</big><span>A quick festival, about 3 minutes per year. Each new year brings higher costs.</span></button>
      <button class="choice" data-do="d:7"><big>7 days</big><span>A full week of business per year, about 20 minutes. Plan stock and upgrades carefully.</span></button>
    </div>
    <p class="note">When the festival ends, your money, upgrades and reputation carry into next year's Pitha Utsav.</p>
    <div class="actions">${back()}</div>`, { d: (a) => next(a === '7' ? 7 : 1), back: cancel });
}

export function recipeScreen(s: GameState, done: () => void, selected: RecipeId = 'patishapta') {
  const r = recipe(selected);
  const open = s.totals.served >= r.unlockAt;
  const need = r.mixes.flatMap((m) => m.ingredients);
  const counts = [...new Set(need)].map((i) => `${need.filter((x) => x === i).length} × ${ingredient(i).name} <em>(${ingredient(i).bengali})</em>`);
  modal('wide', `<h2>Recipe book</h2>
    <div class="tabs">${RECIPES.map((x) => `<button class="tab ${x.id === selected ? 'on' : ''}" data-do="pick:${x.id}">${food(x.id)}<span>${x.name}</span></button>`).join('')}</div>
    <div class="cols">
      <div><h3>${r.name} <span lang="bn">${r.bengali}</span></h3><p>${r.story}</p>
        <p><b>Ingredients</b> (makes ${r.yield}): ${counts.join(', ')}</p>
        <p><b>Difficulty:</b> ${'●'.repeat(r.difficulty)}${'○'.repeat(3 - r.difficulty)} &nbsp; <b>Cooking time:</b> ${r.stages.reduce((a, c) => a + c.seconds, 0)}s &nbsp; <b>Cost per batch:</b> ${rupees(costPerBatch(s, r))}</p>
        ${open ? `<div class="pricer"><b>Your price per piece</b><button class="btn" data-do="price:-2">−</button><output>${rupees(s.prices[r.id])}</output><button class="btn" data-do="price:2">+</button><small>Fair price ${rupees(fairPrice(s, r))}. Higher prices lower ratings and drive people away.</small></div>`
          : `<p class="locked">Unlocks after serving ${r.unlockAt} customers (you have served ${s.totals.served}).</p>`}
      </div>
      <ol>${r.steps.map((x) => `<li>${x}</li>`).join('')}</ol>
    </div>
    <div class="actions">${back()}</div>`, {
    pick: (a) => recipeScreen(s, done, a as RecipeId),
    price: (a) => {
      const fair = fairPrice(s, r);
      s.prices[r.id] = Math.max(Math.round(fair * 0.6), Math.min(fair * 2, s.prices[r.id] + Number(a)));
      recipeScreen(s, done, selected);
    },
    back: done,
  });
}

export function marketScreen(s: GameState, changed: () => void, done: () => void) {
  const again = () => { changed(); marketScreen(s, changed, done); };
  const attempt = (ok: boolean) => { if (ok) audio.play('buy'); else { audio.play('error'); toast('Not enough money.', 'bad'); } again(); };
  modal('wide', `<h2>Bazaar · market and inventory <span class="bal">${rupees(s.money)}</span></h2>
    <table><thead><tr><th>Ingredient</th><th>In stock</th><th>Price</th><th>Overnight spoilage</th><th>Buy</th></tr></thead><tbody>
    ${INGREDIENTS.map((i) => `<tr><td class="ing">${ing(i.id)}<div><b>${i.name}</b> <em>${i.bengali}</em><small>${i.note}</small></div></td>
      <td class="${s.stock[i.id] <= i.lowAt ? 'low' : ''}">${s.stock[i.id]} ${s.stock[i.id] <= i.lowAt ? '<small>Low!</small>' : ''}</td>
      <td>${rupees(priceOf(s, i.id))}</td><td>${i.spoil ? `${Math.round(i.spoil * (1 - s.upgrades.cooler * 0.28) * 100)}%` : 'keeps'}</td>
      <td><button class="btn" data-do="buy:${i.id}|1">+1</button><button class="btn" data-do="buy:${i.id}|5">+5</button></td></tr>`).join('')}
    </tbody></table>
    <div class="actions"><button class="btn" data-do="all:6">Restock all to 6</button><button class="btn" data-do="all:12">Restock all to 12</button>${back('Done')}</div>`, {
    buy: (a) => { const [id, q] = a.split('|'); attempt(buy(s, id as IngredientId, Number(q))); },
    all: (a) => { const spent = restockAll(s, Number(a)); if (spent) toast(`Restocked for ${rupees(spent)}.`, 'good'); attempt(spent > 0 || INGREDIENTS.every((i) => s.stock[i.id] >= Number(a))); },
    back: done,
  });
}

export function upgradeScreen(s: GameState, changed: () => void, done: () => void) {
  modal('wide', `<h2>Improve your stall <span class="bal">${rupees(s.money)}</span></h2>
    <div class="grid">${UPGRADES.map((u) => {
      const lvl = s.upgrades[u.id], cost = u.costs[lvl];
      return `<div class="up"><small>${u.group}</small><b>${u.name}</b><p>${u.desc}</p><span>Level ${lvl}/${u.costs.length}</span>
        ${cost === undefined ? '<em>Complete</em>' : `<button class="btn primary" data-do="up:${u.id}" ${cost > s.money ? 'disabled' : ''}>Buy ${rupees(cost)}</button>`}</div>`;
    }).join('')}</div>
    <p class="note">Every upgrade adds a little nightly maintenance. Extra burners also add utility cost.</p>
    <div class="actions">${back('Done')}</div>`, {
    up: (id) => { if (buyUpgrade(s, id as UpgradeId)) { audio.play('fanfare'); changed(); } upgradeScreen(s, changed, done); },
    back: done,
  });
}

const sum = (rows: Ledger[], k: keyof Ledger) => rows.reduce((a, r) => a + (r[k] as number), 0);

export function booksScreen(s: GameState, done: () => void) {
  const all = [...s.history, s.today];
  const bills = dailyBills(s);
  const profits = s.history.slice(-10).map((l) => ({ l, p: operatingProfit(l) }));
  const max = Math.max(1, ...profits.map((x) => Math.abs(x.p)));
  const row = (label: string, v: number) => `<tr><td>${label}</td><td>${rupees(v)}</td></tr>`;
  const t = s.today;
  modal('wide', `<h2>Account book</h2>
    <div class="stats"><div><small>Balance</small><b>${rupees(s.money)}</b></div><div><small>All-time revenue</small><b>${rupees(s.totals.revenue)}</b></div>
      <div><small>All-time expenses</small><b>${rupees(s.totals.expenses)}</b></div><div><small>${totalProfit(s) >= 0 ? 'Profit' : 'Loss'}</small><b class="${totalProfit(s) >= 0 ? 'green' : 'low'}">${rupees(totalProfit(s))}</b></div></div>
    <div class="cols three">
      <div><h3>Today</h3><table>${row('Sales', t.revenue)}${row('Tips', t.tips)}${row('Ingredients bought', t.ingredients)}${row('Upgrades', t.upgrades)}${row('Ingredients used', t.used)}${row('Wasted', t.wasted)}</table></div>
      <div><h3>Due tonight</h3><table>${row('Stall rent', bills.rent)}${row('Electricity & fuel', bills.utilities)}${row('Maintenance', bills.maintenance)}${row('Other costs', bills.other)}${row('Total', bills.total)}</table>
        <p class="note">Ingredient purchases so far (last ${all.length} days): ${rupees(sum(all, 'ingredients'))}. Festival stall permit at year end: ${rupees(yearPermit(s))}.</p></div>
      <div><h3>Inventory</h3><ul class="inv">${INGREDIENTS.map((i) => `<li class="${s.stock[i.id] <= i.lowAt ? 'low' : ''}">${ing(i.id)} ${i.name}: <b>${s.stock[i.id]}</b></li>`).join('')}</ul></div>
    </div>
    <div class="cols"><div><h3>Daily operating profit</h3><div class="chart">${profits.length ? profits.map(({ l, p }) => `<div><span class="${p < 0 ? 'neg' : ''}" style="height:${Math.max(3, (Math.abs(p) / max) * 60)}px"></span><small>Y${l.year}D${l.day}<br>${rupees(p)}</small></div>`).join('') : '<p class="note">Finish a day to see your history.</p>'}</div></div>
      <div><h3>Latest reviews</h3><ul class="reviews">${s.reviews.slice(0, 4).map((r) => `<li>${starRow(r.stars)} <b>${esc(r.name)}</b><br>${esc(r.text)}</li>`).join('') || '<li>No reviews yet.</li>'}</ul></div></div>
    <div class="actions">${back()}</div>`, { back: done });
}

export function morningScreen(s: GameState, act: { open(): void; market(): void; upgrades(): void; recipes(): void; books(): void; menu(): void }) {
  const bills = dailyBills(s);
  const fresh = unlocked(s).filter((r) => r.unlockAt > 0);
  const last = s.day === s.duration;
  modal('medium morning', `<h2>Pitha Utsav · Year ${s.year}, Day ${s.day} of ${s.duration}</h2>
    <p><b>${esc(s.cookName)}</b>, the stall opens at ${CONFIG.openingHour}:00. Rushes come at lunch and in the evening.</p>
    <div class="stats"><div><small>Money</small><b>${rupees(s.money)}</b></div><div><small>Bills tonight</small><b>${rupees(bills.total)}</b></div>
      <div><small>Reputation</small><b>${s.reputation.toFixed(1)} ★</b></div>${last ? `<div><small>Year-end permit</small><b>${rupees(yearPermit(s))}</b></div>` : ''}</div>
    ${fresh.length ? `<p class="note">Unlocked recipes: ${fresh.map((r) => r.name).join(', ')}.</p>` : ''}
    <div class="actions wrap"><button class="btn" data-do="market">Market</button><button class="btn" data-do="upgrades">Upgrades</button><button class="btn" data-do="recipes">Recipes & prices</button><button class="btn" data-do="books">Accounts</button></div>
    <div class="actions"><button class="btn" data-do="menu">Main menu</button><button class="btn primary big" data-do="open">Open the stall</button></div>`, act);
}

export function summaryScreen(s: GameState, res: DayResult, next: () => void) {
  const l = res.ledger;
  const avg = l.stars.length ? l.stars.reduce((a, b) => a + b, 0) / l.stars.length : 0;
  const row = (label: string, v: number) => `<tr><td>${label}</td><td>${rupees(v)}</td></tr>`;
  modal('medium', `<h2>${res.yearEnded ? `Pitha Utsav year ${l.year} is complete!` : `Day ${l.day} closed`}</h2>
    <p>${l.served} served · ${l.lost} lost · ${l.pithas} pithas sold ${avg ? `· ${starRow(Math.round(avg))} <b>${REACTIONS[Math.round(avg) - 1]}</b>` : ''}</p>
    <div class="cols"><table>${row('Sales', l.revenue)}${row('Tips', l.tips)}${row('Ingredients bought', -l.ingredients)}${row('Rent', -l.rent)}${row('Electricity & fuel', -l.utilities)}${row('Maintenance', -l.maintenance)}${row(res.permit ? 'Other + year permit' : 'Other costs', -l.other)}
      <tr class="total"><td>${res.profit >= 0 ? 'Profit' : 'Loss'}</td><td class="${res.profit >= 0 ? 'green' : 'low'}">${rupees(res.profit)}</td></tr></table>
    <div><p>Balance: <b>${rupees(s.money)}</b></p><p>Food wasted: ${rupees(l.wasted)}</p>
      <p>${res.spoiled.length ? `Spoiled overnight: ${res.spoiled.map((x) => `${x.qty} ${ingredient(x.id).name.toLowerCase()}`).join(', ')}` : 'Nothing spoiled overnight.'}</p>
      ${res.yearEnded ? `<p class="note">The lanterns come down. Your savings, upgrades and reputation stay with you for year ${s.year}, when costs will be higher and crowds larger.</p>` : ''}</div></div>
    <div class="actions"><button class="btn primary big" data-do="next">${res.yearEnded ? `Prepare for year ${s.year}` : 'Next day'}</button></div>`, { next });
}

export function gameOverScreen(s: GameState, reason: string, restart: () => void, menu: () => void) {
  const best = bestRecipe(s);
  modal('medium over', `<h2>Game Over</h2><p>${esc(reason)}</p>
    <div class="stats"><div><small>Final balance</small><b class="${s.money < 0 ? 'low' : ''}">${rupees(s.money)}</b></div>
      <div><small>Customers served</small><b>${s.totals.served}</b></div><div><small>Pithas sold</small><b>${s.totals.pithas}</b></div>
      <div><small>Total profit earned</small><b>${rupees(totalProfit(s))}</b></div></div>
    <p>${best ? `${food(best)} <b>Best recipe:</b> ${recipe(best).name} (${s.totals.byRecipe[best]!.sold} sold)` : 'No pitha was sold.'}</p>
    <p class="note">${esc(s.cookName)} kept the stall open into festival year ${s.history[s.history.length - 1]?.year ?? s.year}.</p>
    <div class="actions"><button class="btn" data-do="menu">Main menu</button><button class="btn primary big" data-do="restart">Restart</button></div>`, { restart, menu });
}

export function pauseScreen(act: { resume(): void; how(): void; settings(): void; menu(): void }) {
  modal('small', `<h2>Paused</h2><div class="stack">
    <button class="btn primary" data-do="resume">Resume</button><button class="btn" data-do="how">How to play</button>
    <button class="btn" data-do="settings">Settings</button><button class="btn" data-do="menu">Quit to menu</button></div>
    <p class="note">Progress is saved at the start of each day.</p>`, act);
}


