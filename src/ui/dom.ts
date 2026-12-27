export const stage = () => document.getElementById('stage')!;
export const layer = () => document.getElementById('ui')!;

export function el(className: string, html = '', parent?: HTMLElement): HTMLDivElement {
  const d = document.createElement('div');
  d.className = className;
  d.innerHTML = html;
  parent?.appendChild(d);
  return d;
}

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const rupees = (n: number) =>
  `${n < 0 ? '−' : ''}₹${Math.abs(Math.round(n)).toLocaleString('en-IN')}`;
export const starRow = (n: number) =>
  `<span class="stars">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`;

/** Replace content only when it changed, so buttons stay stable under the finger. */
export function paint(node: HTMLElement, html: string) {
  if (node.dataset.sig === html) return;
  node.dataset.sig = html;
  node.innerHTML = html;
}

export function toast(text: string, kind: 'good' | 'bad' | 'info' = 'info') {
  const host = document.getElementById('toasts')!;
  const t = el(`toast ${kind}`, esc(text), host);
  while (host.children.length > 3) host.firstElementChild!.remove();
  setTimeout(() => t.remove(), 2600);
}

export const scaleFactor = () => stage().getBoundingClientRect().width / 1280;

type Handler = (action: string, arg: string) => void;

/**
 * One pointer handler for the whole play screen: elements with data-act respond to taps,
 * and elements with data-drag can also be dragged onto a [data-drop] target.
 */
export function bindPointer(
  root: HTMLElement,
  tap: Handler,
  drop: (drag: string, target: string) => void,
) {
  root.addEventListener('pointerdown', (e) => {
    const node = (e.target as HTMLElement).closest<HTMLElement>('[data-act]');
    if (!node || !e.isPrimary || e.button > 0) return;
    e.preventDefault();
    const [action, arg = ''] = node.dataset.act!.split(':');
    const drag = node.dataset.drag;
    if (!drag) {
      tap(action, arg);
      return;
    }

    let ghost: HTMLElement | null = null;
    const x0 = e.clientX,
      y0 = e.clientY;
    const icon = node.querySelector('img')?.src;
    const move = (m: PointerEvent) => {
      if (m.pointerId !== e.pointerId) return;
      if (!ghost && Math.hypot(m.clientX - x0, m.clientY - y0) < 10) return;
      ghost ??= el('ghost', icon ? `<img src="${icon}" alt="">` : '', stage());
      const r = stage().getBoundingClientRect(),
        k = scaleFactor();
      ghost.style.left = `${(m.clientX - r.left) / k}px`;
      ghost.style.top = `${(m.clientY - r.top) / k}px`;
    };
    const end = (u: PointerEvent) => {
      if (u.pointerId !== e.pointerId) return;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      const dragged = !!ghost;
      ghost?.remove();
      if (u.type === 'pointercancel') return;
      if (!dragged) {
        tap(action, arg);
        return;
      }
      const target = document
        .elementFromPoint(u.clientX, u.clientY)
        ?.closest<HTMLElement>('[data-drop]');
      if (target) drop(drag, target.dataset.drop!);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  });
  // Keyboard activation (pointer clicks were already handled above).
  root.addEventListener('click', (e) => {
    const node = (e.target as HTMLElement).closest<HTMLElement>('[data-act]');
    if (!node || e.detail !== 0) return;
    const [action, arg = ''] = node.dataset.act!.split(':');
    tap(action, arg);
  });
}
