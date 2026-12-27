/**
 * All music and sound effects are synthesised live with the Web Audio API.
 * The melody is an original composition; no recordings are used.
 */
export type Sfx =
  | 'click'
  | 'pour'
  | 'sizzle'
  | 'steam'
  | 'mix'
  | 'ready'
  | 'burn'
  | 'coin'
  | 'buy'
  | 'serve'
  | 'happy'
  | 'sad'
  | 'step'
  | 'error'
  | 'fanfare'
  | 'bell';

export interface Settings {
  music: number;
  sfx: number;
  voice: boolean;
}
const KEY = 'pitha-utsav-settings';

function loadSettings(): Settings {
  const def = { music: 0.5, sfx: 0.7, voice: true };
  try {
    return { ...def, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return def;
  }
}

// Scale degrees in semitones above D4, two 16-step phrases.
const MELODY = [
  0,
  4,
  7,
  9,
  7,
  null,
  4,
  7,
  9,
  12,
  9,
  7,
  4,
  null,
  2,
  null,
  0,
  2,
  4,
  7,
  9,
  null,
  7,
  4,
  2,
  4,
  2,
  0,
  -3,
  null,
  0,
  null,
];
const BASS = [-24, -24, -17, -17, -19, -19, -17, -17];

export class AudioEngine {
  settings = loadSettings();
  private ctx?: AudioContext;
  private musicBus?: GainNode;
  private sfxBus?: GainNode;
  private noise?: AudioBuffer;
  private step = 0;
  private nextTime = 0;

  /** Browsers only allow audio after a user gesture. */
  unlock() {
    if (this.ctx) {
      void this.ctx.resume();
      return;
    }
    try {
      this.ctx = new AudioContext();
    } catch {
      return;
    }
    this.musicBus = this.ctx.createGain();
    this.sfxBus = this.ctx.createGain();
    this.musicBus.connect(this.ctx.destination);
    this.sfxBus.connect(this.ctx.destination);
    this.apply();
    const len = this.ctx.sampleRate;
    this.noise = this.ctx.createBuffer(1, len, len);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.ambience();
    this.nextTime = this.ctx.currentTime + 0.1;
    window.setInterval(() => this.schedule(), 60);
    document.addEventListener(
      'visibilitychange',
      () => void (document.hidden ? this.ctx?.suspend() : this.ctx?.resume()),
    );
  }

  apply() {
    if (this.musicBus) this.musicBus.gain.value = this.settings.music * 0.35;
    if (this.sfxBus) this.sfxBus.gain.value = this.settings.sfx;
    try {
      localStorage.setItem(KEY, JSON.stringify(this.settings));
    } catch {
      /* storage unavailable */
    }
  }

  private tone(
    freq: number,
    t: number,
    dur: number,
    vol: number,
    bus: GainNode,
    type: OscillatorType = 'sine',
    slideTo?: number,
  ) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator(),
      g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(bus);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  private hiss(
    t: number,
    dur: number,
    vol: number,
    freq: number,
    bus: GainNode,
    type: BiquadFilterType = 'bandpass',
  ) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource(),
      f = ctx.createBiquadFilter(),
      g = ctx.createGain();
    src.buffer = this.noise!;
    f.type = type;
    f.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(bus);
    src.start(t, Math.random() * 0.4);
    src.stop(t + dur + 0.02);
  }

  /** Low crowd murmur under the music. */
  private ambience() {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource(),
      f = ctx.createBiquadFilter(),
      g = ctx.createGain();
    src.buffer = this.noise!;
    src.loop = true;
    f.type = 'bandpass';
    f.frequency.value = 420;
    f.Q.value = 0.6;
    g.gain.value = 0.02;
    const lfo = ctx.createOscillator(),
      depth = ctx.createGain();
    lfo.frequency.value = 0.23;
    depth.gain.value = 0.009;
    lfo.connect(depth).connect(g.gain);
    src.connect(f).connect(g).connect(this.sfxBus!);
    src.start();
    lfo.start();
  }

  /** Festival loop: flute-like lead, ektara-like pluck, dhol and kartal, 8th notes at 108 bpm. */
  private schedule() {
    const ctx = this.ctx!,
      bus = this.musicBus!;
    const len = 60 / 108 / 2;
    if (this.nextTime < ctx.currentTime) this.nextTime = ctx.currentTime;
    while (this.nextTime < ctx.currentTime + 0.25) {
      const t = this.nextTime,
        i = this.step % 64,
        hz = (n: number) => 293.66 * 2 ** (n / 12);
      const n = MELODY[i % 32];
      if (n !== null && i >= 8) {
        this.tone(
          hz(n + (i >= 32 ? 12 : 0)) * 0.985,
          t,
          len * 1.8,
          i >= 32 ? 0.13 : 0.2,
          bus,
          'triangle',
          hz(n + (i >= 32 ? 12 : 0)),
        );
      }
      if (i % 2 === 0) this.tone(hz(BASS[(i >> 2) % 8]), t, len * 1.5, 0.25, bus, 'triangle');
      if (i % 4 === 3) this.tone(hz(-5), t, len, 0.08, bus, 'sawtooth');
      const beat = i % 8;
      if (beat === 0 || beat === 3 || beat === 6) this.tone(130, t, 0.18, 0.5, bus, 'sine', 55);
      if (beat === 2 || beat === 5 || beat === 7) this.hiss(t, 0.07, 0.22, 1700, bus);
      if (beat % 2 === 1) this.hiss(t, 0.05, 0.12, 7500, bus, 'highpass');
      this.step++;
      this.nextTime += len;
    }
  }

  play(name: Sfx) {
    if (!this.ctx || !this.sfxBus) return;
    const t = this.ctx.currentTime,
      b = this.sfxBus;
    const notes = (list: number[], gap: number, dur = 0.14, type: OscillatorType = 'triangle') =>
      list.forEach((f, i) => {
        this.tone(f, t + i * gap, dur, 0.22, b, type);
      });
    switch (name) {
      case 'click':
        this.tone(660, t, 0.06, 0.15, b, 'square', 500);
        break;
      case 'pour':
        this.hiss(t, 0.45, 0.2, 900, b);
        this.tone(300, t, 0.3, 0.08, b, 'sine', 180);
        break;
      case 'sizzle':
        this.hiss(t, 0.9, 0.22, 5200, b, 'highpass');
        break;
      case 'steam':
        this.hiss(t, 1.0, 0.16, 2600, b);
        break;
      case 'mix':
        this.hiss(t, 0.12, 0.25, 600, b);
        this.tone(220, t, 0.08, 0.15, b, 'sine', 320);
        break;
      case 'ready':
        notes([880, 1175], 0.1);
        break;
      case 'burn':
        notes([220, 185, 147], 0.14, 0.2, 'sawtooth');
        this.hiss(t, 0.7, 0.2, 3000, b);
        break;
      case 'coin':
        notes([988, 1319, 1568], 0.07, 0.16, 'square');
        break;
      case 'buy':
        notes([523, 784], 0.08);
        this.hiss(t, 0.1, 0.2, 4000, b);
        break;
      case 'serve':
        notes([587, 740, 880], 0.06);
        break;
      case 'happy':
        notes([523, 659, 784, 1047], 0.09);
        break;
      case 'sad':
        notes([392, 330, 262], 0.18, 0.25, 'sine');
        break;
      case 'step':
        this.hiss(t, 0.06, 0.18, 300, b, 'lowpass');
        this.hiss(t + 0.24, 0.06, 0.16, 280, b, 'lowpass');
        break;
      case 'error':
        this.tone(160, t, 0.18, 0.2, b, 'square');
        break;
      case 'fanfare':
        notes([523, 523, 659, 784, 659, 784, 1047], 0.13, 0.22);
        break;
      case 'bell':
        this.tone(1046, t, 1.0, 0.2, b);
        this.tone(1568, t, 0.7, 0.1, b);
        break;
    }
  }

  /** Customer voices use the browser's speech synthesis where available. */
  say(text: string, pitch: number) {
    if (
      !this.settings.voice ||
      !this.settings.sfx ||
      !('speechSynthesis' in window) ||
      speechSynthesis.speaking
    )
      return;
    const u = new SpeechSynthesisUtterance(text.replace(/\(.*?\)/g, ''));
    u.lang = 'en-IN';
    u.pitch = Math.min(2, Math.max(0.1, pitch));
    u.rate = 1.05;
    u.volume = this.settings.sfx;
    speechSynthesis.speak(u);
  }
}

export const audio = new AudioEngine();
