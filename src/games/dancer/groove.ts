import { AudioEngine, N } from '../../shared/audio';

/* ================= THE GROOVE ========================================
   Triple Titans plays a fixed chart built up front. This one is a runner,
   so the music is generated a bar at a time and can go as long as the run
   does: four-on-the-floor, offbeat hats, an octave-jumping disco bass and
   chord stabs on the upbeats. Same key as game 1 (A major / F#m) so the
   note table in audio.ts carries straight over.
   ==================================================================== */

export const BPM = 122;
export const SPB = 60 / BPM;
export const BAR = SPB * 4;

interface Chord {
  root: number;
  notes: number[];
}

/* vi – IV – I – V */
const PROG: Chord[] = [
  { root: N.Fs3 / 2, notes: [N.Fs4, N.A4, N.Cs5] },
  { root: N.D3 / 2, notes: [N.D4, N.Fs4, N.A4] },
  { root: N.A2, notes: [N.A3, N.Cs4, N.E4] },
  { root: N.E3 / 2, notes: [N.E4, N.Gs4, N.B4] },
];

/* the classic disco bass walk, as octave multipliers on 8th notes */
const BASS_OCT = [1, 1, 2, 1, 1, 2, 1, 2];

/* a four-bar topline on an 8th grid; 0 is a rest. Only audible once the
   lead layer fades up, which the engine ties to the player's combo. */
const MELODY: number[][] = [
  [N.Fs5, 0, N.E5, 0, N.Cs5, 0, N.E5, 0],
  [N.D5, 0, 0, N.E5, N.Fs5, 0, 0, 0],
  [N.E5, 0, N.Cs5, 0, N.A4, 0, N.Cs5, N.E5],
  [N.Fs5, 0, N.E5, N.Cs5, N.B4, 0, 0, 0],
];

/**
 * Schedules one bar of music at absolute audio-clock times. Called a bar
 * ahead of the playhead, so a dropped frame can never stutter the beat.
 */
export function scheduleBar(audio: AudioEngine, bar: number, t0: number): void {
  const ch = PROG[bar % PROG.length];

  for (let b = 0; b < 4; b++) {
    const t = t0 + b * SPB;
    audio.kick(t);
    if (b === 1 || b === 3) audio.clap(t);
  }

  for (let i = 0; i < 8; i++) {
    const t = t0 + i * (SPB / 2);
    const off = i % 2 === 1;
    audio.hat(t, off ? 1 : 0);
    audio.bass(t, ch.root * BASS_OCT[i], SPB * 0.4);
    /* chords on the upbeats — the shove that makes it disco */
    if (off && i > 1) audio.stab(t, ch.notes, SPB * 0.36);

    const m = MELODY[bar % MELODY.length][i];
    if (m) audio.lead(t, m, SPB * 0.45);
  }
}
