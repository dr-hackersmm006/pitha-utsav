import { modal } from '../modal';
import { backButton } from './shared';

/** Panels shown when starting a new stall. */

const DEFAULT_NAME = 'Mitali';
const MAX_NAME = 14;
const cleanName = (raw: string) => (raw.trim() || DEFAULT_NAME).slice(0, MAX_NAME);

export function namingScreen(next: (name: string) => void, cancel: () => void) {
  const m = modal(
    'small',
    `<h2>What is your name, cook?</h2>
    <p>She runs the stall by herself, in her green saree with a red border.</p>
    <input id="name" type="text" maxlength="${MAX_NAME}" placeholder="${DEFAULT_NAME}" autocomplete="off" aria-label="Character name">
    <div class="actions">${backButton()}<button class="btn primary" data-do="ok">Continue</button></div>`,
    {
      back: cancel,
      ok: () => next(cleanName(m.querySelector<HTMLInputElement>('#name')!.value)),
    },
  );
  const input = m.querySelector<HTMLInputElement>('#name')!;
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') next(cleanName(input.value));
  });
  input.focus();
}

export function durationScreen(next: (d: 1 | 7) => void, cancel: () => void) {
  modal(
    'medium',
    `<h2>How long is this year's Pitha Utsav?</h2>
    <div class="choices">
      <button class="choice" data-do="d:1"><big>1 day</big><span>A quick festival, about 3 minutes per year. Each new year brings higher costs.</span></button>
      <button class="choice" data-do="d:7"><big>7 days</big><span>A full week of business per year, about 20 minutes. Plan stock and upgrades carefully.</span></button>
    </div>
    <p class="note">When the festival ends, your money, upgrades and reputation carry into next year's Pitha Utsav.</p>
    <div class="actions">${backButton()}</div>`,
    { d: (a) => next(a === '7' ? 7 : 1), back: cancel },
  );
}
