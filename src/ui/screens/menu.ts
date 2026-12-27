import { audio } from '../../audio/audio';
import { toast } from '../dom';
import { modal } from '../modal';
import { backButton } from './shared';

/** Settings, help, credits and pause panels. */

export function settingsScreen(done: () => void) {
  const s = audio.settings;
  const m = modal(
    'small',
    `<h2>Settings</h2>
    <label>Music volume <input type="range" id="music" min="0" max="100" value="${s.music * 100}"></label>
    <label>Sound effects <input type="range" id="sfx" min="0" max="100" value="${s.sfx * 100}"></label>
    <label class="row">Customer voices <button class="btn" data-do="voice">${s.voice ? 'On' : 'Off'}</button></label>
    <div class="actions"><button class="btn" data-do="full">Full screen</button>${backButton('Done')}</div>`,
    {
      voice: (_a, n) => {
        s.voice = !s.voice;
        n.textContent = s.voice ? 'On' : 'Off';
        audio.apply();
      },
      full: () => {
        const req = document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen?.();
        req?.catch(() => toast('Full screen is not available on this browser.'));
      },
      back: done,
    },
  );
  m.addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.id === 'music' || t.id === 'sfx') {
      s[t.id] = Number(t.value) / 100;
      audio.apply();
    }
  });
}

export function creditsScreen(done: () => void) {
  modal(
    'medium',
    `<h2>Credits</h2>
    <p><b>Pitha Utsav</b> was made for the SRM University-AP Unstop Igniters Club festival game challenge, December 2026.</p>
    <ul>
      <li>Characters, food, scenery and icons: original vector art drawn in code for this game.</li>
      <li>Music and sound effects: original, synthesised live with the Web Audio API.</li>
      <li>Customer voices: your browser's built-in speech synthesis.</li>
      <li>Font: Baloo Da 2 by Ek Type, SIL Open Font License 1.1.</li>
      <li>Engine: Phaser 3 (MIT). Built with TypeScript and Vite.</li>
      <li>Built with the help of the Claude AI assistant.</li>
    </ul>
    <p><b>Game Creator &amp; Developer:</b> Sagnik Mridha (aka. dr.hackersmm006)</p>
    <div class="actions">${backButton()}</div>`,
    { back: done },
  );
}

export function howToScreen(done: () => void) {
  modal(
    'medium',
    `<h2>How to run your stall</h2>
    <p><b>Pitha</b> are Bengali rice-based delicacies, cooked at winter festivals with <b>gur</b> (jaggery) and <b>narkel</b> (coconut).</p>
    <ol>
      <li><b>Prepare:</b> pick a recipe, tap or drag its ingredients into the bowl, then tap the bowl to mix.</li>
      <li><b>Cook:</b> tap the ready batch to put it on the fire. Act when the ring turns <b class="green">green</b>. Too long and it burns.</li>
      <li><b>Serve:</b> drag a pitha onto a customer's ticket, or just tap the ticket.</li>
      <li><b>Extra:</b> if a ticket asks for <b>nolen gur</b>, select the pitha and press Drizzle before serving.</li>
      <li><b>Survive:</b> rent and bills are charged every night. If your money drops below zero, the stall closes for good.</li>
    </ol>
    <div class="actions">${backButton('Got it')}</div>`,
    { back: done },
  );
}

export function pauseScreen(act: { resume(): void; how(): void; settings(): void; menu(): void }) {
  modal(
    'small',
    `<h2>Paused</h2><div class="stack">
    <button class="btn primary" data-do="resume">Resume</button><button class="btn" data-do="how">How to play</button>
    <button class="btn" data-do="settings">Settings</button><button class="btn" data-do="menu">Quit to menu</button></div>
    <p class="note">Progress is saved at the start of each day.</p>`,
    act,
  );
}
