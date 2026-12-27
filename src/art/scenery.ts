import { INK, svg } from './svg';

/** A small repeatable random generator, so the scenery looks the same on every run. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/** Static winter-evening festival ground, 1280 x 720. */
export function backdrop(): string {
  const r = seeded(7);
  const stars = Array.from(
    { length: 50 },
    () =>
      `<circle cx="${r() * 1280}" cy="${r() * 150}" r="${r() * 1.6 + 0.4}" fill="#fff6d8" opacity="${0.3 + r() * 0.6}"/>`,
  ).join('');
  const stalls = Array.from({ length: 7 }, (_, i) => {
    const x = i * 200 - 30 + r() * 20,
      c = ['#b23a48', '#d9822b', '#3f7d6b', '#6b4c9a'][i % 4];
    return `<rect x="${x + 16}" y="270" width="128" height="80" fill="#4a2e3f"/><path d="M${x} 276L${x + 80} 222L${x + 160} 276Z" fill="${c}"/>
      <path d="M${x} 276${'q10 16 20 0'.repeat(8)}Z" fill="${c}"/><rect x="${x + 36}" y="300" width="88" height="34" rx="4" fill="#f4b860" opacity=".8"/>`;
  }).join('');
  const trees = [40, 420, 870, 1230]
    .map(
      (x) =>
        `<path d="M${x} 300V170" stroke="#1b1630" stroke-width="10"/>${[-70, -40, -10, 20, 55].map((a, i) => `<path d="M${x} 172q${a * 0.5} ${-44 - i * 3} ${a} ${-20 + Math.abs(a) * 0.35}" stroke="#1b1630" stroke-width="8" fill="none" stroke-linecap="round"/>`).join('')}`,
    )
    .join('');
  return svg(
    1280,
    720,
    `
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2352"/><stop offset=".55" stop-color="#6a3d74"/><stop offset="1" stop-color="#e8875a"/></linearGradient>
  <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b06a45"/><stop offset="1" stop-color="#7a4330"/></linearGradient></defs>
  <rect width="1280" height="360" fill="url(#sky)"/>${stars}
  <circle cx="1120" cy="86" r="34" fill="#fff1c9"/><circle cx="1134" cy="78" r="30" fill="#2b2a5c"/>
  <path d="M0 300Q140 220 300 290T640 270T980 285T1280 260V360H0Z" fill="#2c2348" opacity=".8"/>
  ${trees}${stalls}
  <rect y="345" width="1280" height="375" fill="url(#ground)"/>
  <g fill="none" stroke="#fff3df" stroke-width="3" opacity=".22">${[90, 280, 1210].map((x) => `<g transform="translate(${x} 640) scale(1 .45)"><circle r="70"/>${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30})" d="M0-70q22-28 0-52q-22 24 0 52"/>`).join('')}</g>`).join('')}</g>
  <rect y="290" width="1280" height="70" fill="#fff" opacity=".07"/>
  <g stroke="#fff3df" stroke-width="3" fill="none" opacity=".55">${[690, 880, 1070].map((x) => `<g transform="translate(${x} 447) scale(1 .3)"><circle r="56"/><circle r="30"/>${Array.from({ length: 10 }, (_, i) => `<path transform="rotate(${i * 36})" d="M0-56q18-22 0-42q-18 20 0 42"/>`).join('')}</g>`).join('')}</g>`,
  );
}

/** Bamboo stall frame with awning, 620 x 400. Sits behind the cook. */
export function stall(decor: number): string {
  const pole = (x: number) =>
    `<rect x="${x}" y="60" width="22" height="340" rx="8" fill="#c99b4a" stroke="${INK}" stroke-width="3"/>${[120, 200, 280, 350].map((y) => `<path d="M${x} ${y}h22" stroke="#7b5520" stroke-width="5"/>`).join('')}`;
  const scallops = Array.from(
    { length: 12 },
    (_, i) =>
      `<path d="M${8 + i * 50} 82q25 44 50 0Z" fill="${i % 2 ? '#fff3dc' : '#c92a35'}" stroke="${INK}" stroke-width="3"/>`,
  ).join('');
  const shelf = `<rect x="36" y="200" width="548" height="12" fill="#8a5a2b" stroke="${INK}" stroke-width="2"/>
    ${[70, 130, 196].map((x, i) => `<path d="M${x} 200q-22-34 6-44h20q28 10 6 44Z" fill="${['#b5522b', '#c86b3c', '#9c4221'][i]}" stroke="${INK}" stroke-width="3"/>`).join('')}
    ${[450, 505].map((x) => `<ellipse cx="${x}" cy="182" rx="26" ry="18" fill="#d9a521" stroke="${INK}" stroke-width="3"/><path d="M${x - 26} 178h52" stroke="#fff1b0" stroke-width="3"/>`).join('')}
    <path d="M545 200v-52" stroke="#6b4220" stroke-width="6"/><ellipse cx="545" cy="142" rx="14" ry="18" fill="#a87434" stroke="${INK}" stroke-width="3"/>`;
  const extra =
    decor > 0
      ? Array.from(
          { length: 24 },
          (_, i) =>
            `<circle cx="${20 + i * 25}" cy="${112 + Math.sin(i * 0.8) * 10}" r="8" fill="${i % 2 ? '#ff9f1c' : '#ffd23f'}"/>`,
        ).join('')
      : '';
  const flags =
    decor > 1
      ? Array.from(
          { length: 14 },
          (_, i) =>
            `<path d="M${30 + i * 40} 126h28l-14 26Z" fill="${['#2a9d8f', '#e76f51', '#f4a261'][i % 3]}"/>`,
        ).join('')
      : '';
  return svg(
    620,
    400,
    `<rect x="30" y="70" width="560" height="330" fill="#5b3a2a" opacity=".55"/>${shelf}${pole(18)}${pole(580)}
    <path d="M8 82L70 10H550L612 82Z" fill="#d9822b" stroke="${INK}" stroke-width="4"/>
    <path d="M140 10L108 82M250 10L236 82M370 10L384 82M480 10L512 82" stroke="#a85a14" stroke-width="5"/>${scallops}${extra}${flags}`,
  );
}

/** Front counter with alpana (rice-paste floor art) motifs, 600 x 120. */
export function counter(): string {
  const motif = (x: number) =>
    `<g transform="translate(${x} 66)" fill="none" stroke="#fff6e3" stroke-width="3"><circle r="12"/>${Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${i * 45})" d="M0-14q10-10 0-24q-10 14 0 24"/>`).join('')}</g>`;
  return svg(
    600,
    120,
    `<rect x="4" y="18" width="592" height="100" fill="#a8432f" stroke="${INK}" stroke-width="4"/>
    <rect y="4" width="600" height="20" rx="6" fill="#d3a45a" stroke="${INK}" stroke-width="4"/>${[70, 185, 300, 415, 530].map(motif).join('')}`,
  );
}

export const lantern = (color: string) =>
  svg(
    50,
    76,
    `<path d="M25 0v12" stroke="${INK}" stroke-width="3"/><rect x="13" y="10" width="24" height="8" fill="#e9b949"/><ellipse cx="25" cy="39" rx="22" ry="23" fill="${color}" stroke="${INK}" stroke-width="2.5"/><path d="M25 16v46M13 20q-10 19 0 38M37 20q10 19 0 38" stroke="#fff" stroke-width="2" fill="none" opacity=".55"/><rect x="13" y="59" width="24" height="7" fill="#e9b949"/><path d="M19 66v9M25 66v10M31 66v9" stroke="#e9b949" stroke-width="2"/>`,
  );

export const visitor = (tone: string, wide: boolean) =>
  svg(
    60,
    110,
    `<circle cx="30" cy="20" r="15" fill="${tone}"/><path d="M${wide ? 4 : 12} 110Q${wide ? 6 : 14} 36 30 36T${wide ? 56 : 48} 110Z" fill="${tone}"/>`,
  );
export const puff = () => svg(40, 40, `<circle cx="20" cy="20" r="18" fill="#fff" opacity=".75"/>`);
