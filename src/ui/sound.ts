/** Music and effects made in the browser: no audio files, so it works offline. */
export type Effect = 'click' | 'alert' | 'win' | 'lose';
export interface SoundSettings { music: boolean; effects: boolean }

const KEY = 'wd-sound';
function read(): SoundSettings {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '') as Partial<SoundSettings>;
    return { music: s.music !== false, effects: s.effects !== false };
  } catch { return { music: true, effects: true }; }
}

let settings = read();
let ctx: AudioContext | undefined;
let loop: number | undefined;
let bar = 0;
const listeners = new Set<() => void>();

export const soundSettings = () => settings;
export const subscribeSound = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
export function setSound(change: Partial<SoundSettings>) {
  settings = { ...settings, ...change };
  try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* kept for this visit only */ }
  music();
  listeners.forEach((fn) => fn());
}

function tone(freq: number, at: number, length: number, volume: number, type: OscillatorType = 'sine') {
  if (!ctx) return;
  const start = ctx.currentTime + at, osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + Math.min(length / 3, 0.6));
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + length);
}

/** A slow march in D minor: a chord, a bass note and two drum beats. */
const CHORDS = [[146.8, 174.6, 220], [116.5, 146.8, 174.6], [98, 116.5, 146.8], [110, 138.6, 164.8]];
function playBar() {
  const chord = CHORDS[bar++ % CHORDS.length]!;
  chord.forEach((f) => tone(f, 0, 6, 0.025, 'triangle'));
  tone(chord[0]! / 2, 0, 6, 0.05);
  [0, 3].forEach((at) => tone(55, at, 0.4, 0.07));
  if (bar % 2 === 0) [2, 1, 2].forEach((n, i) => tone(chord[n]! * 2, 1.5 + i * 1.2, 1.4, 0.018));
}

function music() {
  const wanted = settings.music && !!ctx && !document.hidden;
  if (wanted && loop === undefined) { playBar(); loop = window.setInterval(playBar, 6000); }
  else if (!wanted && loop !== undefined) { window.clearInterval(loop); loop = undefined; }
}

export function play(effect: Effect) {
  if (!settings.effects || !ctx) return;
  if (effect === 'click') tone(660, 0, 0.07, 0.05, 'square');
  else if (effect === 'alert') [0, 0.25, 0.5].forEach((at) => tone(440, at, 0.2, 0.12, 'sawtooth'));
  else (effect === 'win' ? [262, 330, 392, 523] : [262, 233, 196, 147]).forEach((f, i) => tone(f, i * 0.25, 0.7, 0.12, 'triangle'));
}

/** Browsers allow sound only after a touch, so everything starts with the first one. */
export function startSound(): () => void {
  const touch = (e: Event) => {
    try {
      ctx ??= new AudioContext();
      if (ctx.state === 'suspended') void ctx.resume();
    } catch { return; }
    music();
    if ((e.target as Element | null)?.closest?.('button')) play('click');
  };
  const hidden = () => { if (document.hidden) void ctx?.suspend(); else void ctx?.resume(); music(); };
  document.addEventListener('click', touch, true);
  document.addEventListener('visibilitychange', hidden);
  return () => {
    document.removeEventListener('click', touch, true);
    document.removeEventListener('visibilitychange', hidden);
    if (loop !== undefined) window.clearInterval(loop);
    loop = undefined;
    void ctx?.close();
    ctx = undefined;
  };
}
