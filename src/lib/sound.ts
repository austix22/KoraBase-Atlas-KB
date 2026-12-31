import { useCallback } from 'react';

/**
 * Rich, varied Web Audio synthesizer for KoraBase Atlas.
 * Uses pentatonic pitch cycling, micro-humanization, stereo-like harmonic layering,
 * filtered noise whooshes, and distinct acoustic recipes (kalimba, Rhodes, glass bell,
 * tactile wood switch, celesta) so interactions feel alive and never repetitive.
 */

let audioCtx: AudioContext | null = null;
let tapCycleIndex = 0;
let popCycleIndex = 0;
let stepCycleIndex = 0;

export function getSharedAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export type SoundKind =
  | 'click'
  | 'step'
  | 'success'
  | 'error'
  | 'toggle'
  | 'copy'
  | 'pop'
  | 'xp'
  | 'combo'
  | 'complete'
  | 'nav'
  | 'tab'
  | 'code'
  | 'hint'
  | 'whoosh';

const CLICK_SCALE = [440, 493.88, 523.25, 587.33, 659.25, 587.33]; // A4-E5 soft pentatonic
const POP_SCALE = [392, 440, 523.25, 587.33]; // G4-D5 bubble notes
const STEP_ROOTS = [523.25, 587.33, 659.25, 587.33]; // C5, D5, E5, D5

function playTone(
  ctx: AudioContext,
  freq: number,
  startTime: number,
  duration: number,
  volume: number,
  opts?: {
    wave?: OscillatorType;
    overtoneRatio?: number;
    overtoneGain?: number;
    pitchEnd?: number;
    filterFreq?: number;
    attack?: number;
  }
): void {
  const wave = opts?.wave ?? 'triangle';
  const overtoneRatio = opts?.overtoneRatio ?? 2;
  const overtoneGainVal = opts?.overtoneGain ?? 0.26;
  const filterFreq = opts?.filterFreq ?? 3200;
  const attack = opts?.attack ?? 0.008;

  // Subtle +/- 1.2% humanization so consecutive sounds never feel robotic
  const humanize = 1 + (Math.random() - 0.5) * 0.024;
  const f0 = freq * humanize;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(filterFreq, startTime);
  filter.frequency.exponentialRampToValueAtTime(
    Math.max(320, filterFreq * 0.32),
    startTime + duration
  );

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, startTime);
  master.gain.linearRampToValueAtTime(volume, startTime + attack);
  master.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  filter.connect(master);
  master.connect(ctx.destination);

  const osc1 = ctx.createOscillator();
  osc1.type = wave;
  osc1.frequency.setValueAtTime(f0, startTime);
  if (opts?.pitchEnd) {
    osc1.frequency.exponentialRampToValueAtTime(
      opts.pitchEnd * humanize,
      startTime + duration * 0.85
    );
  }
  osc1.connect(filter);
  osc1.start(startTime);
  osc1.stop(startTime + duration + 0.02);

  if (overtoneGainVal > 0) {
    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(f0 * overtoneRatio, startTime);
    g2.gain.setValueAtTime(overtoneGainVal, startTime);
    g2.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.58);
    osc2.connect(g2);
    g2.connect(filter);
    osc2.start(startTime);
    osc2.stop(startTime + duration * 0.62);
  }
}

/**
 * Soft filtered air-whoosh for page transitions or advancing cards.
 */
function playSoftAirWhoosh(ctx: AudioContext, startTime: number, volume = 0.045): void {
  const bufferSize = Math.floor(ctx.sampleRate * 0.14);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * 0.6;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.setValueAtTime(1.4, startTime);
  filter.frequency.setValueAtTime(600, startTime);
  filter.frequency.exponentialRampToValueAtTime(1800, startTime + 0.12);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.14);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(startTime);
  noise.stop(startTime + 0.15);
}

export function playUiSound(kind: SoundKind, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getSharedAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  try {
    // 1. Musical kalimba tap (cycles softly so clicks never sound monotonous)
    if (kind === 'click') {
      const freq = CLICK_SCALE[tapCycleIndex % CLICK_SCALE.length];
      tapCycleIndex += 1;
      playTone(ctx, freq, now, 0.075, 0.095, {
        wave: 'sine',
        pitchEnd: freq * 0.72,
        overtoneRatio: 2.75,
        overtoneGain: 0.16,
        filterFreq: 2200,
      });
      return;
    }

    // 2. Playful water-drop / bubble pop
    if (kind === 'pop') {
      const base = POP_SCALE[popCycleIndex % POP_SCALE.length];
      popCycleIndex += 1;
      playTone(ctx, base, now, 0.095, 0.105, {
        wave: 'sine',
        pitchEnd: base * 1.68,
        overtoneRatio: 2,
        overtoneGain: 0.2,
        filterFreq: 2900,
      });
      return;
    }

    // 3. Crisp mechanical-wood toggle switch
    if (kind === 'toggle' || kind === 'tab') {
      playTone(ctx, 415, now, 0.05, 0.08, {
        wave: 'triangle',
        overtoneRatio: 2,
        overtoneGain: 0.18,
        filterFreq: 2100,
      });
      playTone(ctx, 622.25, now + 0.032, 0.08, 0.09, {
        wave: 'sine',
        overtoneRatio: 2.5,
        overtoneGain: 0.18,
        filterFreq: 2900,
      });
      return;
    }

    // 4. Crisp glass-bell copy chime
    if (kind === 'copy') {
      playTone(ctx, 880, now, 0.09, 0.085, {
        wave: 'sine',
        overtoneRatio: 3,
        overtoneGain: 0.22,
        filterFreq: 4200,
      });
      playTone(ctx, 1318.51, now + 0.05, 0.16, 0.095, {
        wave: 'sine',
        overtoneRatio: 2,
        overtoneGain: 0.24,
        filterFreq: 4800,
      });
      return;
    }

    // 5. Advancing step / screen (Rhodes fifth + soft air whoosh)
    if (kind === 'step' || kind === 'nav' || kind === 'whoosh') {
      const root = STEP_ROOTS[stepCycleIndex % STEP_ROOTS.length];
      stepCycleIndex += 1;
      playSoftAirWhoosh(ctx, now, 0.038);
      playTone(ctx, root, now, 0.12, 0.095, {
        wave: 'triangle',
        overtoneRatio: 2,
        overtoneGain: 0.2,
        filterFreq: 2800,
      });
      playTone(ctx, root * 1.5, now + 0.055, 0.18, 0.105, {
        wave: 'sine',
        overtoneRatio: 2,
        overtoneGain: 0.24,
        filterFreq: 3400,
      });
      return;
    }

    // 6. Soft mechanical code-run / hint / sparkle chime
    if (kind === 'code' || kind === 'hint' || kind === 'xp') {
      playTone(ctx, 783.99, now, 0.11, 0.095, {
        wave: 'sine',
        overtoneRatio: 2,
        overtoneGain: 0.28,
        filterFreq: 4200,
      });
      playTone(ctx, 1174.66, now + 0.055, 0.21, 0.105, {
        wave: 'sine',
        overtoneRatio: 2,
        overtoneGain: 0.25,
        filterFreq: 5000,
      });
      return;
    }

    // 7. Combo streak ascending kalimba sparkle
    if (kind === 'combo') {
      const notes = [659.25, 783.99, 987.77, 1318.51];
      notes.forEach((freq, idx) => {
        playTone(ctx, freq, now + idx * 0.055, 0.19, 0.1, {
          wave: 'sine',
          overtoneRatio: 2,
          overtoneGain: 0.28,
          filterFreq: 4600,
        });
      });
      return;
    }

    // 8. Lush Rhodes-marimba correct-answer chime (Gmaj9 feel)
    if (kind === 'success') {
      const notes = [
        { f: 587.33, t: 0, d: 0.18, v: 0.105 },
        { f: 783.99, t: 0.06, d: 0.22, v: 0.11 },
        { f: 987.77, t: 0.12, d: 0.3, v: 0.12 },
        { f: 1174.66, t: 0.17, d: 0.36, v: 0.085 },
      ];
      notes.forEach((n) => {
        playTone(ctx, n.f, now + n.t, n.d, n.v, {
          wave: 'triangle',
          overtoneRatio: 2,
          overtoneGain: 0.28,
          filterFreq: 4000,
        });
      });
      return;
    }

    // 9. Celebratory Lesson Complete Chord Bloom
    if (kind === 'complete') {
      playSoftAirWhoosh(ctx, now, 0.045);
      const fanfare = [
        { f: 523.25, t: 0.0, d: 0.22, v: 0.11 },
        { f: 659.25, t: 0.07, d: 0.24, v: 0.11 },
        { f: 783.99, t: 0.14, d: 0.28, v: 0.115 },
        { f: 987.77, t: 0.2, d: 0.38, v: 0.1 },
        { f: 1046.5, t: 0.25, d: 0.48, v: 0.13 },
        { f: 1318.51, t: 0.31, d: 0.52, v: 0.09 },
      ];
      fanfare.forEach((n) => {
        playTone(ctx, n.f, now + n.t, n.d, n.v, {
          wave: 'triangle',
          overtoneRatio: 2,
          overtoneGain: 0.3,
          filterFreq: 4500,
        });
      });
      return;
    }

    // 10. Friendly warm wood "bonk-bop" (gentle, never harsh)
    if (kind === 'error') {
      playTone(ctx, 311.13, now, 0.12, 0.11, {
        wave: 'triangle',
        pitchEnd: 290,
        overtoneRatio: 1.5,
        overtoneGain: 0.12,
        filterFreq: 1100,
      });
      playTone(ctx, 233.08, now + 0.1, 0.21, 0.12, {
        wave: 'triangle',
        pitchEnd: 212,
        overtoneRatio: 1.5,
        overtoneGain: 0.1,
        filterFreq: 950,
      });
    }
  } catch {
    // Ignore audio context restrictions if user has not interacted yet
  }
}

export function useUiSound(enabled: boolean) {
  return useCallback(
    (kind: SoundKind) => {
      playUiSound(kind, enabled);
    },
    [enabled]
  );
}
