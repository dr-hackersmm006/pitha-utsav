import { CONFIG } from '../../data/config';
import { ingredient } from '../../data/ingredients';
import { recipe } from '../../data/recipes';
import { REACTIONS } from '../../systems/customers';
import type { DayResult } from '../../systems/economy';
import { bestRecipe, dailyBills, totalProfit, unlocked, yearPermit } from '../../systems/economy';
import type { GameState } from '../../systems/state';
import { esc, rupees, starRow } from '../dom';
import { food } from '../icons';
import { modal } from '../modal';
import { moneyRow } from './shared';

/** Morning planning, end-of-day summary and game over. */

export function morningScreen(
  s: GameState,
  act: {
    open(): void;
    market(): void;
    upgrades(): void;
    recipes(): void;
    books(): void;
    menu(): void;
  },
) {
  const bills = dailyBills(s);
  const fresh = unlocked(s).filter((r) => r.unlockAt > 0);
  const last = s.day === s.duration;
  modal(
    'medium morning',
    `<h2>Pitha Utsav · Year ${s.year}, Day ${s.day} of ${s.duration}</h2>
    <p><b>${esc(s.cookName)}</b>, the stall opens at ${CONFIG.openingHour}:00. Rushes come at lunch and in the evening.</p>
    <div class="stats"><div><small>Money</small><b>${rupees(s.money)}</b></div><div><small>Bills tonight</small><b>${rupees(bills.total)}</b></div>
      <div><small>Reputation</small><b>${s.reputation.toFixed(1)} ★</b></div>${last ? `<div><small>Year-end permit</small><b>${rupees(yearPermit(s))}</b></div>` : ''}</div>
    ${fresh.length ? `<p class="note">Unlocked recipes: ${fresh.map((r) => r.name).join(', ')}.</p>` : ''}
    <div class="actions wrap"><button class="btn" data-do="market">Market</button><button class="btn" data-do="upgrades">Upgrades</button><button class="btn" data-do="recipes">Recipes & prices</button><button class="btn" data-do="books">Accounts</button></div>
    <div class="actions"><button class="btn" data-do="menu">Main menu</button><button class="btn primary big" data-do="open">Open the stall</button></div>`,
    act,
  );
}

export function summaryScreen(s: GameState, res: DayResult, next: () => void) {
  const l = res.ledger;
  const avg = l.stars.length ? l.stars.reduce((a, b) => a + b, 0) / l.stars.length : 0;
  modal(
    'medium',
    `<h2>${res.yearEnded ? `Pitha Utsav year ${l.year} is complete!` : `Day ${l.day} closed`}</h2>
    <p>${l.served} served · ${l.lost} lost · ${l.pithas} pithas sold ${avg ? `· ${starRow(Math.round(avg))} <b>${REACTIONS[Math.round(avg) - 1]}</b>` : ''}</p>
    <div class="cols"><table>${moneyRow('Sales', l.revenue)}${moneyRow('Tips', l.tips)}${moneyRow('Ingredients bought', -l.ingredients)}${moneyRow('Rent', -l.rent)}${moneyRow('Electricity & fuel', -l.utilities)}${moneyRow('Maintenance', -l.maintenance)}${moneyRow(res.permit ? 'Other + year permit' : 'Other costs', -l.other)}
      <tr class="total"><td>${res.profit >= 0 ? 'Profit' : 'Loss'}</td><td class="${res.profit >= 0 ? 'green' : 'low'}">${rupees(res.profit)}</td></tr></table>
    <div><p>Balance: <b>${rupees(s.money)}</b></p><p>Food wasted: ${rupees(l.wasted)}</p>
      <p>${res.spoiled.length ? `Spoiled overnight: ${res.spoiled.map((x) => `${x.qty} ${ingredient(x.id).name.toLowerCase()}`).join(', ')}` : 'Nothing spoiled overnight.'}</p>
      ${res.yearEnded ? `<p class="note">The lanterns come down. Your savings, upgrades and reputation stay with you for year ${s.year}, when costs will be higher and crowds larger.</p>` : ''}</div></div>
    <div class="actions"><button class="btn primary big" data-do="next">${res.yearEnded ? `Prepare for year ${s.year}` : 'Next day'}</button></div>`,
    { next },
  );
}

export function gameOverScreen(
  s: GameState,
  reason: string,
  restart: () => void,
  menu: () => void,
) {
  const best = bestRecipe(s);
  modal(
    'medium over',
    `<h2>Game Over</h2><p>${esc(reason)}</p>
    <div class="stats"><div><small>Final balance</small><b class="${s.money < 0 ? 'low' : ''}">${rupees(s.money)}</b></div>
      <div><small>Customers served</small><b>${s.totals.served}</b></div><div><small>Pithas sold</small><b>${s.totals.pithas}</b></div>
      <div><small>Total profit earned</small><b>${rupees(totalProfit(s))}</b></div></div>
    <p>${best ? `${food(best)} <b>Best recipe:</b> ${recipe(best).name} (${s.totals.byRecipe[best]!.sold} sold)` : 'No pitha was sold.'}</p>
    <p class="note">${esc(s.cookName)} kept the stall open into festival year ${s.history[s.history.length - 1]?.year ?? s.year}.</p>
    <div class="actions"><button class="btn" data-do="menu">Main menu</button><button class="btn primary big" data-do="restart">Restart</button></div>`,
    { restart, menu },
  );
}
