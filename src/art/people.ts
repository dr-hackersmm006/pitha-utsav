import type { Look, Mood } from '../data/customers';
import { INK, svg } from './svg';

export type CookFace = 'happy' | 'stressed' | 'oops' | 'celebrate';

function face(cx: number, cy: number, kind: CookFace | Mood) {
  const eyes =
    kind === 'celebrate'
      ? `<path d="M${cx - 24} ${cy}q8-11 16 0M${cx + 8} ${cy}q8-11 16 0" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`
      : `<ellipse cx="${cx - 16}" cy="${cy}" rx="5.5" ry="${kind === 'oops' || kind === 'stressed' ? 8 : 7}" fill="${INK}"/><ellipse cx="${cx + 16}" cy="${cy}" rx="5.5" ry="${kind === 'oops' || kind === 'stressed' ? 8 : 7}" fill="${INK}"/><circle cx="${cx - 14}" cy="${cy - 3}" r="2" fill="#fff"/><circle cx="${cx + 18}" cy="${cy - 3}" r="2" fill="#fff"/>`;
  const tilt = kind === 'angry' ? 7 : kind === 'stressed' || kind === 'oops' ? -7 : 0;
  const brows = `<path d="M${cx - 26} ${cy - 16 - tilt}L${cx - 8} ${cy - 16 + tilt}M${cx + 8} ${cy - 16 + tilt}L${cx + 26} ${cy - 16 - tilt}" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
  const my = cy + 24;
  const mouth = {
    happy: `<path d="M${cx - 13} ${my - 3}q13 15 26 0z" fill="#a3293a" stroke="${INK}" stroke-width="2"/>`,
    celebrate: `<path d="M${cx - 17} ${my - 5}q17 27 34 0z" fill="#a3293a" stroke="${INK}" stroke-width="2.5"/><path d="M${cx - 9} ${my + 6}q9-6 18 0q-9 8-18 0" fill="#f08a8a"/>`,
    neutral: `<path d="M${cx - 10} ${my + 2}h20" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`,
    stressed: `<path d="M${cx - 13} ${my + 3}q4-7 8 0t9 0t9 0" stroke="${INK}" stroke-width="3" fill="none"/>`,
    oops: `<ellipse cx="${cx}" cy="${my + 3}" rx="7" ry="9" fill="#7c1d2b" stroke="${INK}" stroke-width="2"/>`,
    angry: `<path d="M${cx - 12} ${my + 7}q12-13 24 0" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
  }[kind];
  const blush =
    kind === 'angry'
      ? ''
      : `<ellipse cx="${cx - 28}" cy="${cy + 15}" rx="8" ry="5" fill="#e2705f" opacity=".45"/><ellipse cx="${cx + 28}" cy="${cy + 15}" rx="8" ry="5" fill="#e2705f" opacity=".45"/>`;
  const sweat =
    kind === 'stressed' || kind === 'oops'
      ? `<path d="M${cx + 42} ${cy - 26}q9 13 0 17q-9-4 0-17" fill="#8fd3ff" stroke="#2b7bb9" stroke-width="2"/>`
      : '';
  return (
    eyes +
    brows +
    mouth +
    blush +
    sweat +
    `<path d="M${cx - 2} ${cy + 6}q-3 8 4 8" stroke="${INK}" stroke-width="2" fill="none" opacity=".6"/>`
  );
}

/** The cook: green saree with red border, apron, hair bun with marigolds. 240 x 330. */
export function cookBody(): string {
  const skin = '#c78560';
  return svg(
    240,
    330,
    `
  <path d="M62 150Q120 128 178 150L204 330H36Z" fill="#1f8a4c" stroke="${INK}" stroke-width="4"/>
  <path d="M70 156Q120 140 170 156L160 196H80Z" fill="#c92a35" stroke="${INK}" stroke-width="3"/>
  <path d="M66 152L96 140L190 262L196 330L168 330Z" fill="#279e59" stroke="${INK}" stroke-width="3"/>
  <path d="M96 140L190 262L196 330" fill="none" stroke="#d7263d" stroke-width="12"/>
  <path d="M96 140L190 262L196 330" fill="none" stroke="#ffd166" stroke-width="3" stroke-dasharray="6 8"/>
  <path d="M82 210H158L170 330H70Z" fill="#fff6e3" stroke="${INK}" stroke-width="3"/>
  <path d="M80 208h80v14H80z" fill="#c92a35" stroke="${INK}" stroke-width="3"/>
  <rect x="96" y="250" width="48" height="30" rx="6" fill="none" stroke="#c92a35" stroke-width="3"/>
  <circle cx="120" cy="265" r="7" fill="#f4a024"/>
  <rect x="106" y="122" width="28" height="30" fill="${skin}" stroke="${INK}" stroke-width="3"/>
  <path d="M100 148q20 22 40 0" fill="none" stroke="#ffcf4a" stroke-width="5"/>`,
  );
}

export function cookHead(kind: CookFace): string {
  const skin = '#d0906a';
  return svg(
    180,
    170,
    `
  <circle cx="140" cy="54" r="28" fill="#1c1210" stroke="${INK}" stroke-width="3"/>
  <g fill="#ff9f1c" stroke="#c96b00" stroke-width="1.5"><circle cx="150" cy="31" r="8"/><circle cx="163" cy="44" r="8"/><circle cx="167" cy="62" r="8"/></g>
  <path d="M32 88Q24 14 90 14Q158 14 148 92L142 120H38Z" fill="#1c1210" stroke="${INK}" stroke-width="3"/>
  <ellipse cx="90" cy="93" rx="51" ry="59" fill="${skin}" stroke="${INK}" stroke-width="3.5"/>
  <path d="M38 90Q36 30 90 30Q146 30 142 90Q126 52 92 46Q62 50 38 90Z" fill="#1c1210"/>
  <path d="M90 30V47" stroke="#d7263d" stroke-width="4"/>
  <circle cx="90" cy="60" r="5.5" fill="#d7263d"/>
  <g fill="#ffcf4a" stroke="${INK}" stroke-width="1.5"><circle cx="39" cy="112" r="7"/><circle cx="141" cy="112" r="7"/></g>
  ${face(90, 90, kind)}`,
  );
}

/** One arm, pivoting at the top-centre shoulder. 60 x 130. */
export function arm(sleeve: string, skin: string): string {
  return svg(
    60,
    130,
    `
  <path d="M14 10Q30 0 46 10L44 58H16Z" fill="${sleeve}" stroke="${INK}" stroke-width="3"/>
  <path d="M16 50h28v10H16z" fill="#d7263d"/>
  <path d="M20 60h20l-4 46h-12Z" fill="${skin}" stroke="${INK}" stroke-width="3"/>
  <circle cx="30" cy="112" r="13" fill="${skin}" stroke="${INK}" stroke-width="3"/>
  <path d="M22 96h16M22 101h16" stroke="#e8453c" stroke-width="3.5"/>`,
  );
}

/** Customer without legs (legs are separate so they can walk). 200 x 270. */
export function customer(look: Look, mood: Mood): string {
  const { skin, hair, top, accent, style } = look;
  const head = style === 'child' ? 1.08 : 1;
  const body = `<path d="M58 140Q100 122 142 140L156 270H44Z" fill="${top}" stroke="${INK}" stroke-width="4"/>
    <path d="M58 146L42 214q-4 12 8 14t14-10l8-48M142 146l16 68q4 12-8 14t-14-10l-8-48" fill="${top}" stroke="${INK}" stroke-width="3.5"/>
    <g fill="${skin}" stroke="${INK}" stroke-width="3"><circle cx="53" cy="228" r="11"/><circle cx="147" cy="228" r="11"/></g>`;
  const extra: Record<Look['style'], [string, string, string]> = {
    // [behind head, in front of head, on body]
    granny: [
      `<circle cx="140" cy="52" r="23" fill="${hair}" stroke="${INK}" stroke-width="3"/>`,
      `<path d="M46 92Q42 26 100 26T154 92Q140 48 100 44T46 92Z" fill="${hair}" stroke="${INK}" stroke-width="3"/><g fill="none" stroke="${INK}" stroke-width="3"><circle cx="84" cy="83" r="14"/><circle cx="116" cy="83" r="14"/><path d="M98 83h4"/></g>`,
      `<path d="M58 142L148 270H118L52 180Z" fill="${accent}" stroke="${INK}" stroke-width="3"/>`,
    ],
    student: [
      '',
      `<path d="M48 80Q44 24 104 26T154 80Q130 46 112 58Q92 42 48 80Z" fill="${hair}" stroke="${INK}" stroke-width="3"/>`,
      `<path d="M68 140l8 96M132 140l-8 96" stroke="${accent}" stroke-width="12"/><rect x="82" y="190" width="36" height="24" rx="5" fill="${accent}"/>`,
    ],
    tourist: [
      `<path d="M46 80q-6 60 16 70h76q22-10 16-70" fill="${hair}"/>`,
      `<ellipse cx="100" cy="47" rx="70" ry="13" fill="${accent}" stroke="${INK}" stroke-width="3"/><path d="M62 46Q64 8 100 10T138 46Z" fill="${accent}" stroke="${INK}" stroke-width="3"/>`,
      `<path d="M66 140L112 196M134 140L112 196" stroke="${INK}" stroke-width="4"/><rect x="88" y="192" width="48" height="32" rx="6" fill="#333"/><circle cx="112" cy="208" r="10" fill="#8ecae6" stroke="#fff" stroke-width="3"/>`,
    ],
    critic: [
      '',
      `<path d="M46 84Q48 28 100 28T154 84Q136 50 70 56Z" fill="${hair}" stroke="${INK}" stroke-width="3"/><g fill="none" stroke="${INK}" stroke-width="3.5"><rect x="68" y="71" width="30" height="24" rx="4"/><rect x="102" y="71" width="30" height="24" rx="4"/></g>`,
      `<path d="M86 134L100 152L114 134L108 200L100 212L92 200Z" fill="${accent}" stroke="${INK}" stroke-width="3"/><rect x="120" y="180" width="30" height="40" rx="3" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M126 190h18M126 198h18M126 206h12" stroke="${INK}" stroke-width="2"/>`,
    ],
    child: [
      `<g fill="${hair}"><circle cx="46" cy="62" r="20"/><circle cx="154" cy="62" r="20"/></g>`,
      `<path d="M50 78Q52 30 100 30T150 78Q124 50 100 56T50 78Z" fill="${hair}"/><g fill="${accent}"><circle cx="54" cy="50" r="9"/><circle cx="146" cy="50" r="9"/></g>`,
      `<circle cx="100" cy="190" r="16" fill="${accent}"/><circle cx="100" cy="190" r="6" fill="#fff"/>`,
    ],
    uncle: [
      '',
      `<path d="M48 76Q50 36 74 34M152 76Q150 36 126 34" fill="none" stroke="${hair}" stroke-width="15" stroke-linecap="round"/><path d="M82 108q18-12 36 0q-18 2-36 0" fill="${hair}" stroke="${hair}" stroke-width="5"/>`,
      `<path d="M62 142q30 40 76 6l8 30q-40 34-88 2Z" fill="${accent}" stroke="${INK}" stroke-width="3"/>`,
    ],
    vip: [
      '',
      `<path d="M46 72Q40 20 100 18T154 72Q100 46 46 72Z" fill="${accent}" stroke="${INK}" stroke-width="3"/><circle cx="100" cy="36" r="9" fill="#d7263d" stroke="${INK}" stroke-width="2"/><path d="M76 108q12-10 24 0q12-10 24 0" fill="none" stroke="${hair}" stroke-width="7" stroke-linecap="round"/>`,
      `<path d="M100 140V270" stroke="${accent}" stroke-width="6"/><path d="M60 142q40 70 80 0" fill="none" stroke="${accent}" stroke-width="7" stroke-dasharray="3 7" stroke-linecap="round"/>`,
    ],
    auntie: [
      `<circle cx="142" cy="56" r="22" fill="${hair}"/>`,
      `<path d="M46 90Q42 26 100 26T154 90Q134 46 100 44T46 90Z" fill="${hair}" stroke="${INK}" stroke-width="3"/><circle cx="100" cy="62" r="5" fill="#d7263d"/><g fill="${accent}"><circle cx="49" cy="108" r="6"/><circle cx="151" cy="108" r="6"/></g>`,
      `<path d="M60 142L152 270H122L52 190Z" fill="${accent}" stroke="${INK}" stroke-width="3"/>`,
    ],
  };
  const [behind, front, onBody] = extra[style];
  return svg(
    200,
    270,
    `${body}${onBody}
    <rect x="88" y="126" width="24" height="18" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <g transform="translate(100 86) scale(${head}) translate(-100 -86)">${behind}
    <ellipse cx="100" cy="86" rx="52" ry="55" fill="${skin}" stroke="${INK}" stroke-width="3.5"/>
    ${face(100, 82, mood)}${front}</g>`,
  );
}

export const leg = (color: string) =>
  svg(
    34,
    80,
    `<rect x="7" y="0" width="20" height="66" rx="8" fill="${color}" stroke="${INK}" stroke-width="3"/><path d="M5 63h20q10 2 8 12H5Z" fill="#4a2c1d" stroke="${INK}" stroke-width="2.5"/>`,
  );
