import { getSharedAudioContext } from './sound';

/**
 * Soft, non-fatiguing Web Audio Ambient Focus Theme for learning sessions.
 * Synthesizes a warm low-passed electric-pad progression (Cmaj9 -> Am9 -> Fmaj7 -> G6)
 * plus occasional distant kalimba/bell droplets so students stay calm and focused.
 * Zero external audio files required — 100% offline.
 */

const CHORD_PROGRESSION: number[][] = [
  [130.81, 196.0, 246.94, 293.66], // Cmaj9 (C3, G3, B3, D4)
  [110.0, 164.81, 246.94, 261.63], // Am9 (A2, E3, B3, C4)
  [174.61, 220.0, 261.63, 329.63], // Fmaj7 (F3, A3, C4, E4)
  [196.0, 246.94, 293.66, 329.63], // G6 (G3, B3, D4, E4)
];

const DROPLET_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77];

let isPlaying = false;
let masterGain: GainNode | null = null;
let chordTimer: number | null = null;
let dropletTimer: number | null = null;
let chordIndex = 0;
let unlockHandler: (() => void) | null = null;

function schedulePadChord(ctx: AudioContext, dest: AudioNode, freqs: number[]): void {
  const now = ctx.currentTime;
  const duration = 7.6;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(340, now);
  filter.frequency.linearRampToValueAtTime(560, now + duration * 0.45);
  filter.frequency.linearRampToValueAtTime(320, now + duration);

  const chordGain = ctx.createGain();
  chordGain.gain.setValueAtTime(0.0001, now);
  chordGain.gain.linearRampToValueAtTime(0.24, now + 2.1);
  chordGain.gain.setValueAtTime(0.24, now + duration - 2.4);
  chordGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  filter.connect(chordGain);
  chordGain.connect(dest);

  freqs.forEach((f, idx) => {
    const osc = ctx.createOscillator();
    osc.type = idx === 0 ? 'sine' : 'triangle';
    // Gentle chorus detune for warm analog pad feel
    osc.frequency.setValueAtTime(f * (1 + (idx % 2 === 0 ? -0.0018 : 0.0018)), now);
    osc.connect(filter);
    osc.start(now);
    osc.stop(now + duration + 0.1);
  });
}

function scheduleSoftDroplet(ctx: AudioContext, dest: AudioNode): void {
  const now = ctx.currentTime;
  const freq = DROPLET_NOTES[Math.floor(Math.random() * DROPLET_NOTES.length)];

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1400, now);
  filter.frequency.exponentialRampToValueAtTime(420, now + 2.2);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.11, now + 0.06);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(dest);
  osc.start(now);
  osc.stop(now + 2.5);
}

function clearTimers(): void {
  if (chordTimer !== null) {
    window.clearInterval(chordTimer);
    chordTimer = null;
  }
  if (dropletTimer !== null) {
    window.clearTimeout(dropletTimer);
    dropletTimer = null;
  }
}

function removeUnlockListener(): void {
  if (unlockHandler && typeof window !== 'undefined') {
    window.removeEventListener('pointerdown', unlockHandler);
    window.removeEventListener('keydown', unlockHandler);
    unlockHandler = null;
  }
}

function beginAudioGraph(ctx: AudioContext): void {
  if (!isPlaying) return;
  if (!masterGain) {
    masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.connect(ctx.destination);
  }

  const now = ctx.currentTime;
  masterGain.gain.cancelScheduledValues(now);
  masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
  masterGain.gain.linearRampToValueAtTime(0.065, now + 1.4);

  clearTimers();
  schedulePadChord(ctx, masterGain, CHORD_PROGRESSION[chordIndex % CHORD_PROGRESSION.length]);
  chordIndex += 1;

  chordTimer = window.setInterval(() => {
    if (!isPlaying || !masterGain) return;
    if (ctx.state === 'suspended') return;
    schedulePadChord(ctx, masterGain, CHORD_PROGRESSION[chordIndex % CHORD_PROGRESSION.length]);
    chordIndex += 1;
  }, 6200);

  const queueDroplet = () => {
    if (!isPlaying || !masterGain) return;
    if (ctx.state === 'running') {
      scheduleSoftDroplet(ctx, masterGain);
    }
    const nextMs = 3400 + Math.random() * 2600;
    dropletTimer = window.setTimeout(queueDroplet, nextMs);
  };
  dropletTimer = window.setTimeout(queueDroplet, 2200);
}

/**
 * Starts the soft ambient focus theme. If the browser has not yet received
 * a user gesture (AudioContext suspended), automatically starts on first click/key.
 */
export function startAmbientFocus(): void {
  if (typeof window === 'undefined') return;
  if (isPlaying) return;
  isPlaying = true;

  const ctx = getSharedAudioContext();
  if (!ctx) return;

  if (ctx.state === 'running') {
    beginAudioGraph(ctx);
    return;
  }

  // Wait for the very first user gesture to unlock Web Audio smoothly
  removeUnlockListener();
  unlockHandler = () => {
    removeUnlockListener();
    if (!isPlaying) return;
    ctx.resume()
      .then(() => {
        if (isPlaying) beginAudioGraph(ctx);
      })
      .catch(() => {});
  };
  window.addEventListener('pointerdown', unlockHandler, { once: true });
  window.addEventListener('keydown', unlockHandler, { once: true });
}

export function stopAmbientFocus(): void {
  isPlaying = false;
  removeUnlockListener();
  clearTimers();

  const ctx = getSharedAudioContext();
  if (ctx && masterGain) {
    const now = ctx.currentTime;
    try {
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
    } catch {
      // ignore if context already closed
    }
  }
}

export function isAmbientFocusPlaying(): boolean {
  return isPlaying;
}
