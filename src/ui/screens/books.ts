import { INGREDIENTS } from '../../data/ingredients';
import { dailyBills, operatingProfit, totalProfit, yearPermit } from '../../systems/economy';
import type { GameState, Ledger } from '../../systems/state';
import { esc, rupees, starRow } from '../dom';
import { ing } from '../icons';
import { modal } from '../modal';
import { backButton, moneyRow } from './shared';

/** The account book. */

const sum = (rows: Ledger[], k: keyof Ledger) => rows.reduce((a, r) => a + (r[k] as number), 0);

export function booksScreen(s: GameState, done: () => void) {
  const all = [...s.history, s.today];
  const bills = dailyBills(s);
  const profits = s.history.slice(-10).map((l) => ({ l, p: operatingProfit(l) }));
  const max = Math.max(1, ...profits.map((x) => Math.abs(x.p)));
  const t = s.today;
  modal(
    'wide',
    `<h2>Account book</h2>
    <div class="stats"><div><small>Balance</small><b>${rupees(s.money)}</b></div><div><small>All-time revenue</small><b>${rupees(s.totals.revenue)}</b></div>
      <div><small>All-time expenses</small><b>${rupees(s.totals.expenses)}</b></div><div><small>${totalProfit(s) >= 0 ? 'Profit' : 'Loss'}</small><b class="${totalProfit(s) >= 0 ? 'green' : 'low'}">${rupees(totalProfit(s))}</b></div></div>
    <div class="cols three">
      <div><h3>Today</h3><table>${moneyRow('Sales', t.revenue)}${moneyRow('Tips', t.tips)}${moneyRow('Ingredients bought', t.ingredients)}${moneyRow('Upgrades', t.upgrades)}${moneyRow('Ingredients used', t.used)}${moneyRow('Wasted', t.wasted)}</table></div>
      <div><h3>Due tonight</h3><table>${moneyRow('Stall rent', bills.rent)}${moneyRow('Electricity & fuel', bills.utilities)}${moneyRow('Maintenance', bills.maintenance)}${moneyRow('Other costs', bills.other)}${moneyRow('Total', bills.total)}</table>
        <p class="note">Ingredient purchases so far (last ${all.length} days): ${rupees(sum(all, 'ingredients'))}. Festival stall permit at year end: ${rupees(yearPermit(s))}.</p></div>
      <div><h3>Inventory</h3><ul class="inv">${INGREDIENTS.map((i) => `<li class="${s.stock[i.id] <= i.lowAt ? 'low' : ''}">${ing(i.id)} ${i.name}: <b>${s.stock[i.id]}</b></li>`).join('')}</ul></div>
    </div>
    <div class="cols"><div><h3>Daily operating profit</h3><div class="chart">${profits.length ? profits.map(({ l, p }) => `<div><span class="${p < 0 ? 'neg' : ''}" style="height:${Math.max(3, (Math.abs(p) / max) * 60)}px"></span><small>Y${l.year}D${l.day}<br>${rupees(p)}</small></div>`).join('') : '<p class="note">Finish a day to see your history.</p>'}</div></div>
      <div><h3>Latest reviews</h3><ul class="reviews">${
        s.reviews
          .slice(0, 4)
          .map((r) => `<li>${starRow(r.stars)} <b>${esc(r.name)}</b><br>${esc(r.text)}</li>`)
          .join('') || '<li>No reviews yet.</li>'
      }</ul></div></div>
    <div class="actions">${backButton()}</div>`,
    { back: done },
  );
}
