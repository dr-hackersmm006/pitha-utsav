import '@fontsource/baloo-da-2/latin-500.css';
import '@fontsource/baloo-da-2/latin-700.css';
import '@fontsource/baloo-da-2/bengali-700.css';
import './style.css';
import Phaser from 'phaser';
import { Game } from './game';
import { StallScene } from './scene/StallScene';
import { el, layer, stage } from './ui/dom';

function fitStage() {
  const k = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage().style.transform = `translate(-50%, -50%) scale(${k})`;
}

function fail(message: string) {
  if (document.querySelector('.fatal')) return;
  el('fatal', `<p>${message}</p><button onclick="location.reload()">Reload</button>`, layer());
}

async function boot() {
  fitStage();
  window.addEventListener('resize', fitStage);
  window.addEventListener('contextmenu', (e) => e.preventDefault());
  const loading = el('loading', 'Lighting the stove…', layer());
  try {
    await Promise.all([
      document.fonts.load('700 20px "Baloo Da 2"'),
      document.fonts.load('700 20px "Baloo Da 2"', 'পিঠা'),
    ]);
  } catch {
    /* fall back to system fonts */
  }

  const scene = new StallScene();
  scene.onReady = () => {
    loading.remove();
    const game = new Game(scene);
    game.mainMenu();
    if (import.meta.env.DEV) Object.assign(window, { game });
  };
  new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'scene',
    width: 1280,
    height: 720,
    backgroundColor: '#1d2352',
    scene,
    banner: false,
    audio: { noAudio: true },
  });

  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      /* game still works online */
    });
  }
}

window.addEventListener('error', () =>
  fail('Something went wrong. Your progress was saved at the start of the day.'),
);
void boot();
