import type { IngredientId } from '../data/ingredients';
import type { RecipeId } from '../data/recipes';
import { INK, svg } from './svg';

const s = `stroke="${INK}" stroke-width="3" stroke-linejoin="round"`;

export function ingredientIcon(id: IngredientId): string {
  const bowl = (fill: string, color: string) =>
    `<path d="M10 36h60q-4 32-30 32T10 36Z" fill="${color}" ${s}/><path d="M14 36q10-26 26-24t26 24Z" fill="${fill}" ${s}/>`;
  const art: Record<IngredientId, string> = {
    riceFlour:
      bowl('#fffaf0', '#b5651d') +
      `<path d="M58 8q12 6 12 18M62 14l8-4M66 22l8-2" stroke="#c99a2e" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    maida: bowl('#f3dcae', '#3a7ca5'),
    milk: `<path d="M24 20h30l-4 10q16 8 16 24q0 18-27 18T12 54q0-16 16-24Z" fill="#c9d6df" ${s}/><path d="M24 20h30l-2 8H26Z" fill="#fff" ${s}/><path d="M15 52q24-12 50 0q-2 16-26 16T15 52Z" fill="#fff"/>`,
    coconut: `<path d="M8 34h64q0 36-32 36T8 34Z" fill="#7a4a24" ${s}/><ellipse cx="40" cy="34" rx="32" ry="14" fill="#fffdf6" ${s}/><ellipse cx="40" cy="35" rx="17" ry="6" fill="#d8ecf3"/><path d="M14 46l8 6M24 58l8 4M62 46l-8 8" stroke="#4d2c14" stroke-width="3" stroke-linecap="round"/>`,
    gur: `<path d="M10 56l8-26 22-8 28 12 4 28-30 8Z" fill="#b8660f" ${s}/><path d="M18 30l24 10 26-6M42 40v30" stroke="#7d3f05" stroke-width="3" fill="none"/>`,
    nolenGur: `<path d="M20 30q-18 40 20 40t20-40Z" fill="#b5522b" ${s}/><ellipse cx="40" cy="28" rx="24" ry="9" fill="#5a2606" ${s}/><path d="M26 28q14 7 28 0" stroke="#e8961f" stroke-width="5" fill="none"/><path d="M18 46h44" stroke="#f6c453" stroke-width="4" stroke-dasharray="5 6"/>`,
  };
  return svg(80, 80, art[id]);
}

/** Finished or cooking food, 100 x 80. `doneness`: 0 raw, 1 ready, 2 burnt. */
export function foodIcon(id: RecipeId, doneness = 1, drizzled = false): string {
  const c = (raw: string, done: string) =>
    doneness === 0 ? raw : doneness === 1 ? done : '#3a2116';
  const art: Record<RecipeId, string> = {
    patishapta: `<g transform="rotate(-9 50 42)"><rect x="10" y="26" width="80" height="34" rx="17" fill="${c('#f8ecc8', '#f1c873')}" ${s}/><ellipse cx="82" cy="43" rx="8" ry="15" fill="#8a4b14" ${s}/><ellipse cx="82" cy="43" rx="3.5" ry="8" fill="#fff6e0"/><path d="M22 32q6 6 14 2M44 50q10 4 18-3M50 33h10" stroke="${c('#e8d6a0', '#c4822a')}" stroke-width="5" stroke-linecap="round" fill="none"/></g>`,
    chitoi: `<ellipse cx="50" cy="48" rx="40" ry="24" fill="${c('#f6f1df', '#f3e3b5')}" ${s}/><ellipse cx="50" cy="42" rx="31" ry="15" fill="${c('#fdfaf0', '#fdf1cf')}"/><g fill="${c('#e6dfc6', '#d9ad5e')}"><circle cx="36" cy="40" r="3.5"/><circle cx="52" cy="36" r="4.5"/><circle cx="65" cy="44" r="3"/><circle cx="47" cy="50" r="3"/><circle cx="30" cy="48" r="2.5"/></g>`,
    bhapa: `<path d="M12 62Q14 16 50 16T88 62Q50 78 12 62Z" fill="${c('#f2eee0', '#fffdf4')}" ${s}/><path d="M36 26q14-10 28 0q-6 12-14 12t-14-12Z" fill="${c('#c99a5a', '#a9590f')}"/><g fill="#fff" stroke="#cbbf9e"><circle cx="28" cy="50" r="3"/><circle cx="66" cy="54" r="3"/><circle cx="46" cy="58" r="2.5"/></g>`,
    dudhPuli: `<path d="M10 40h80q-4 32-40 32T10 40Z" fill="#c86b3c" ${s}/><ellipse cx="50" cy="40" rx="40" ry="14" fill="${c('#fbfaf4', '#fbe7b8')}" ${s}/><g fill="${c('#eee8d6', '#fffaf0')}" stroke="${INK}" stroke-width="2"><path d="M20 40q14-20 28 0q-14 8-28 0Z"/><path d="M46 36q14-18 28 2q-14 8-28-2Z"/><path d="M38 48q12-16 26 0q-12 6-26 0Z"/></g>`,
    gokul: `<ellipse cx="50" cy="46" rx="36" ry="26" fill="${c('#f3dfae', '#d98b1f')}" ${s}/><ellipse cx="50" cy="42" rx="26" ry="17" fill="${c('#f8ebc6', '#eba63a')}"/><path d="M34 36q10-8 22-6" stroke="#fff3c4" stroke-width="5" fill="none" stroke-linecap="round"/><g fill="#7a9b3a"><circle cx="46" cy="44" r="3.5"/><circle cx="58" cy="40" r="3"/></g>`,
    malpua: `<ellipse cx="50" cy="45" rx="42" ry="27" fill="${c('#f6e2b0', '#a9520f')}" ${s}/><ellipse cx="50" cy="44" rx="31" ry="18" fill="${c('#fbedc4', '#e59a32')}"/><path d="M30 40q10-10 24-8" stroke="#ffe29a" stroke-width="5" fill="none" stroke-linecap="round"/><g fill="#fff3d6"><circle cx="44" cy="52" r="3"/><circle cx="64" cy="46" r="3"/><circle cx="56" cy="38" r="2.5"/></g>`,
  };
  const syrup = drizzled
    ? `<path d="M22 34q10 16 18 2t18 4t20-2" stroke="#8a3d02" stroke-width="7" fill="none" stroke-linecap="round" opacity=".92"/>`
    : '';
  return svg(100, 80, art[id] + syrup);
}

export const appIcon = () =>
  svg(
    512,
    512,
    `<rect width="512" height="512" fill="#1f6b4a"/><circle cx="256" cy="256" r="196" fill="#f6c453"/><circle cx="256" cy="256" r="172" fill="#c92a35"/>
  <g fill="none" stroke="#fff6e3" stroke-width="7">${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30} 256 256)" d="M256 96q26 26 0 52q-26-26 0-52Z"/>`).join('')}</g>
  <path d="M112 322Q118 160 256 160T400 322Q256 376 112 322Z" fill="#fffdf4" stroke="${INK}" stroke-width="12"/><path d="M200 196q56-36 112 0q-22 46-56 46t-56-46Z" fill="#a9590f"/>
  <path d="M206 140q-24-26 0-52M256 134q-24-26 0-52M306 140q-24-26 0-52" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round"/>`,
  );
