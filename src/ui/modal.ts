import { audio } from '../audio/audio';
import { el, layer } from './dom';

export type Buttons = Record<string, (arg: string, node: HTMLElement) => void>;

let current: HTMLElement | null = null;

export const modalOpen = () => !!current;
export function closeModal() {
  current?.remove();
  current = null;
}

/** Full-screen panel. Buttons are any element with data-do="name" or data-do="name:arg". */
export function modal(kind: string, html: string, buttons: Buttons) {
  closeModal();
  const m = el(
    `modal ${kind}`,
    `<div class="card" role="dialog" aria-modal="true">${html}</div>`,
    layer(),
  );
  m.addEventListener('click', (e) => {
    const node = (e.target as HTMLElement).closest<HTMLElement>('[data-do]');
    if (!node || node.hasAttribute('disabled')) return;
    const [name, arg = ''] = node.dataset.do!.split(':');
    audio.unlock();
    audio.play('click');
    buttons[name]?.(arg, node);
  });
  current = m;
  return m;
}
