import { audio } from '../../audio/audio';
import type { IngredientId } from '../../data/ingredients';
import { INGREDIENTS, ingredient } from '../../data/ingredients';
import type { RecipeId } from '../../data/recipes';
import { RECIPES, recipe } from '../../data/recipes';
import type { UpgradeId } from '../../data/upgrades';
import { UPGRADES } from '../../data/upgrades';
import {
  buy,
  buyUpgrade,
  costPerBatch,
  fairPrice,
  priceOf,
  restockAll,
} from '../../systems/economy';
import type { GameState } from '../../systems/state';
import { rupees, toast } from '../dom';
import { food, ing } from '../icons';
import { modal } from '../modal';
import { backButton } from './shared';

/** Recipe book, market and upgrade shop. */

export function recipeScreen(s: GameState, done: () => void, selected: RecipeId = 'patishapta') {
  const r = recipe(selected);
  const open = s.totals.served >= r.unlockAt;
  const need = r.mixes.flatMap((m) => m.ingredients);
  const counts = [...new Set(need)].map(
    (i) =>
      `${need.filter((x) => x === i).length} × ${ingredient(i).name} <em>(${ingredient(i).bengali})</em>`,
  );
  modal(
    'wide',
    `<h2>Recipe book</h2>
    <div class="tabs">${RECIPES.map((x) => `<button class="tab ${x.id === selected ? 'on' : ''}" data-do="pick:${x.id}">${food(x.id)}<span>${x.name}</span></button>`).join('')}</div>
    <div class="cols">
      <div><h3>${r.name} <span lang="bn">${r.bengali}</span></h3><p>${r.story}</p>
        <p><b>Ingredients</b> (makes ${r.yield}): ${counts.join(', ')}</p>
        <p><b>Difficulty:</b> ${'●'.repeat(r.difficulty)}${'○'.repeat(3 - r.difficulty)} &nbsp; <b>Cooking time:</b> ${r.stages.reduce((a, c) => a + c.seconds, 0)}s &nbsp; <b>Cost per batch:</b> ${rupees(costPerBatch(s, r))}</p>
        ${
          open
            ? `<div class="pricer"><b>Your price per piece</b><button class="btn" data-do="price:-2">−</button><output>${rupees(s.prices[r.id])}</output><button class="btn" data-do="price:2">+</button><small>Fair price ${rupees(fairPrice(s, r))}. Higher prices lower ratings and drive people away.</small></div>`
            : `<p class="locked">Unlocks after serving ${r.unlockAt} customers (you have served ${s.totals.served}).</p>`
        }
      </div>
      <ol>${r.steps.map((x) => `<li>${x}</li>`).join('')}</ol>
    </div>
    <div class="actions">${backButton()}</div>`,
    {
      pick: (a) => recipeScreen(s, done, a as RecipeId),
      price: (a) => {
        const fair = fairPrice(s, r);
        s.prices[r.id] = Math.max(
          Math.round(fair * 0.6),
          Math.min(fair * 2, s.prices[r.id] + Number(a)),
        );
        recipeScreen(s, done, selected);
      },
      back: done,
    },
  );
}

export function marketScreen(s: GameState, changed: () => void, done: () => void) {
  const again = () => {
    changed();
    marketScreen(s, changed, done);
  };
  const attempt = (ok: boolean) => {
    if (ok) audio.play('buy');
    else {
      audio.play('error');
      toast('Not enough money.', 'bad');
    }
    again();
  };
  modal(
    'wide',
    `<h2>Bazaar · market and inventory <span class="bal">${rupees(s.money)}</span></h2>
    <table><thead><tr><th>Ingredient</th><th>In stock</th><th>Price</th><th>Overnight spoilage</th><th>Buy</th></tr></thead><tbody>
    ${INGREDIENTS.map(
      (
        i,
      ) => `<tr><td class="ing">${ing(i.id)}<div><b>${i.name}</b> <em>${i.bengali}</em><small>${i.note}</small></div></td>
      <td class="${s.stock[i.id] <= i.lowAt ? 'low' : ''}">${s.stock[i.id]} ${s.stock[i.id] <= i.lowAt ? '<small>Low!</small>' : ''}</td>
      <td>${rupees(priceOf(s, i.id))}</td><td>${i.spoil ? `${Math.round(i.spoil * (1 - s.upgrades.cooler * 0.28) * 100)}%` : 'keeps'}</td>
      <td><button class="btn" data-do="buy:${i.id}|1">+1</button><button class="btn" data-do="buy:${i.id}|5">+5</button></td></tr>`,
    ).join('')}
    </tbody></table>
    <div class="actions"><button class="btn" data-do="all:6">Restock all to 6</button><button class="btn" data-do="all:12">Restock all to 12</button>${backButton('Done')}</div>`,
    {
      buy: (a) => {
        const [id, q] = a.split('|');
        attempt(buy(s, id as IngredientId, Number(q)));
      },
      all: (a) => {
        const spent = restockAll(s, Number(a));
        if (spent) toast(`Restocked for ${rupees(spent)}.`, 'good');
        attempt(spent > 0 || INGREDIENTS.every((i) => s.stock[i.id] >= Number(a)));
      },
      back: done,
    },
  );
}

export function upgradeScreen(s: GameState, changed: () => void, done: () => void) {
  modal(
    'wide',
    `<h2>Improve your stall <span class="bal">${rupees(s.money)}</span></h2>
    <div class="grid">${UPGRADES.map((u) => {
      const lvl = s.upgrades[u.id],
        cost = u.costs[lvl];
      return `<div class="up"><small>${u.group}</small><b>${u.name}</b><p>${u.desc}</p><span>Level ${lvl}/${u.costs.length}</span>
        ${cost === undefined ? '<em>Complete</em>' : `<button class="btn primary" data-do="up:${u.id}" ${cost > s.money ? 'disabled' : ''}>Buy ${rupees(cost)}</button>`}</div>`;
    }).join('')}</div>
    <p class="note">Every upgrade adds a little nightly maintenance. Extra burners also add utility cost.</p>
    <div class="actions">${backButton('Done')}</div>`,
    {
      up: (id) => {
        if (buyUpgrade(s, id as UpgradeId)) {
          audio.play('fanfare');
          changed();
        }
        upgradeScreen(s, changed, done);
      },
      back: done,
    },
  );
}
