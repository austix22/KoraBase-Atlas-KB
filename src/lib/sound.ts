import { useCallback } from 'react';

/**
 * Studio-grade harmonic Web Audio synthesizer inspired by Duolingo & Brilliant.
 * Synthesizes warm marimba/kalimba plucks, crystal bell chimes, wooden switches,
 * friendly error "boop-bop", XP gems, combo chimes, and celebratory fanfare.
 * Zero external MP3s required — 100% offline and instant.
 */

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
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
  | 'complete';

/**
 * Plays a rich marimba/bell note with harmonic overtone, soft attack, and lowpass warmth.
 */
function playHarmonicNote(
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
  }
): void {
  const wave = opts?.wave ?? 'triangle';
  const overtoneRatio = opts?.overtoneRatio ?? 2;
  const overtoneGainVal = opts?.overtoneGain ?? 0.28;
  const filterFreq = opts?.filterFreq ?? 3200;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(filterFreq, startTime);
  filter.frequency.exponentialRampToValueAtTime(Math.max(400, filterFreq * 0.35), startTime + duration);

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, startTime);
  master.gain.linearRampToValueAtTime(volume, startTime + 0.008);
  master.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  filter.connect(master);
  master.connect(ctx.destination);

  // Fundamental oscillator
  const osc1 = ctx.createOscillator();
  osc1.type = wave;
  osc1.frequency.setValueAtTime(freq, startTime);
  if (opts?.pitchEnd) {
    osc1.frequency.exponentialRampToValueAtTime(opts.pitchEnd, startTime + duration * 0.85);
  }
  osc1.connect(filter);
  osc1.start(startTime);
  osc1.stop(startTime + duration + 0.02);

  // Warm harmonic overtone (gives marimba/bell body instead of cheap raw beep)
  if (overtoneGainVal > 0) {
    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * overtoneRatio, startTime);
    g2.gain.setValueAtTime(overtoneGainVal, startTime);
    g2.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.55);
    osc2.connect(g2);
    g2.connect(filter);
    osc2.start(startTime);
    osc2.stop(startTime + duration * 0.6);
  }
}

export function playUiSound(kind: SoundKind, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  try {
    // 1. Soft woody marimba tap (buttons & cards)
    if (kind === 'click') {
      playHarmonicNote(ctx, 520, now, 0.065, 0.11, {
        wave: 'sine',
        pitchEnd: 360,
        overtoneRatio: 2.8,
        overtoneGain: 0.18,
        filterFreq: 2400,
      });
      return;
    }

    // 2. Playful bubble pop (selecting cards/nodes)
    if (kind === 'pop') {
      playHarmonicNote(ctx, 390, now, 0.085, 0.12, {
        wave: 'sine',
        pitchEnd: 680,
        overtoneRatio: 2,
        overtoneGain: 0.22,
        filterFreq: 3000,
      });
      return;
    }

    // 3. Crisp two-tone wooden toggle switch
    if (kind === 'toggle') {
      playHarmonicNote(ctx, 440, now, 0.055, 0.09, {
        wave: 'triangle',
        overtoneRatio: 2,
        overtoneGain: 0.2,
        filterFreq: 2200,
      });
      playHarmonicNote(ctx, 660, now + 0.035, 0.075, 0.1, {
        wave: 'sine',
        overtoneRatio: 2,
        overtoneGain: 0.18,
        filterFreq: 2800,
      });
      return;
    }

    // 4. Crisp crystalline copy double-ping
    if (kind === 'copy') {
      playHarmonicNote(ctx, 783.99, now, 0.09, 0.1, { wave: 'sine', overtoneRatio: 2, overtoneGain: 0.3, filterFreq: 4200 }); // G5
      playHarmonicNote(ctx, 1046.5, now + 0.05, 0.14, 0.11, { wave: 'sine', overtoneRatio: 2, overtoneGain: 0.25, filterFreq: 4800 }); // C6
      return;
    }

    // 5. Advancing step / screen (warm rising marimba fifth)
    if (kind === 'step') {
      playHarmonicNote(ctx, 523.25, now, 0.11, 0.11, { wave: 'triangle', overtoneRatio: 2, overtoneGain: 0.22, filterFreq: 3000 }); // C5
      playHarmonicNote(ctx, 783.99, now + 0.055, 0.16, 0.12, { wave: 'sine', overtoneRatio: 2, overtoneGain: 0.24, filterFreq: 3600 }); // G5
      return;
    }

    // 6. XP Gem sparkle chime
    if (kind === 'xp') {
      playHarmonicNote(ctx, 987.77, now, 0.12, 0.11, { wave: 'sine', overtoneRatio: 2, overtoneGain: 0.35, filterFreq: 5200 }); // B5
      playHarmonicNote(ctx, 1318.51, now + 0.06, 0.22, 0.13, { wave: 'sine', overtoneRatio: 2, overtoneGain: 0.3, filterFreq: 5800 }); // E6
      return;
    }

    // 7. Combo streak rising chime
    if (kind === 'combo') {
      const notes = [659.25, 880, 1174.66, 1318.51]; // E5 A5 D6 E6
      notes.forEach((freq, idx) => {
        playHarmonicNote(ctx, freq, now + idx * 0.055, 0.18, 0.11, {
          wave: 'sine',
          overtoneRatio: 2,
          overtoneGain: 0.3,
          filterFreq: 4800,
        });
      });
      return;
    }

    // 8. Duolingo-style joyful correct-answer bell chime (G5 -> B5 -> D6)
    if (kind === 'success') {
      const notes = [
        { f: 587.33, t: 0, d: 0.16, v: 0.12 },     // D5
        { f: 783.99, t: 0.065, d: 0.18, v: 0.13 }, // G5
        { f: 987.77, t: 0.13, d: 0.28, v: 0.14 },  // B5
      ];
      notes.forEach((n) => {
        playHarmonicNote(ctx, n.f, now + n.t, n.d, n.v, {
          wave: 'triangle',
          overtoneRatio: 2,
          overtoneGain: 0.32,
          filterFreq: 4200,
        });
      });
      return;
    }

    // 9. Celebratory Lesson Complete Fanfare (C5 -> E5 -> G5 -> B5 -> C6 chord shimmer)
    if (kind === 'complete') {
      const fanfare = [
        { f: 523.25, t: 0.0, d: 0.18, v: 0.12 },   // C5
        { f: 659.25, t: 0.07, d: 0.18, v: 0.12 },  // E5
        { f: 783.99, t: 0.14, d: 0.22, v: 0.13 },  // G5
        { f: 1046.5, t: 0.21, d: 0.42, v: 0.15 },  // C6
        { f: 1318.51, t: 0.27, d: 0.45, v: 0.11 }, // E6 sparkle
      ];
      fanfare.forEach((n) => {
        playHarmonicNote(ctx, n.f, now + n.t, n.d, n.v, {
          wave: 'triangle',
          overtoneRatio: 2,
          overtoneGain: 0.34,
          filterFreq: 4600,
        });
      });
      return;
    }

    // 10. Friendly Duolingo-style soft descending "bonk-bop" (warm, never harsh!)
    if (kind === 'error') {
      playHarmonicNote(ctx, 311.13, now, 0.13, 0.13, {
        wave: 'triangle',
        pitchEnd: 293.66,
        overtoneRatio: 1.5,
        overtoneGain: 0.15,
        filterFreq: 1200,
      }); // Eb4
      playHarmonicNote(ctx, 233.08, now + 0.11, 0.22, 0.14, {
        wave: 'triangle',
        pitchEnd: 215,
        overtoneRatio: 1.5,
        overtoneGain: 0.12,
        filterFreq: 1000,
      }); // Bb3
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
