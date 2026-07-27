import { N } from '../../shared/audio';

export const BPM = 126;
export const SPB = 60 / BPM;
export const BAR = SPB * 4;
export const BARS = 48;
export const SONG_END = BARS * BAR + 1.2;

export type Section = 'intro' | 'verse' | 'chorus' | 'free' | 'final' | 'outro';

export function sectionOf(bar: number): Section {
  if (bar < 2) return 'intro';
  if (bar < 10) return 'verse';
  if (bar < 18) return 'chorus';
  if (bar < 22) return 'verse';
  if (bar < 26) return 'free';
  if (bar < 34) return 'chorus';
  if (bar < 46) return 'final';
  return 'outro';
}

interface ChordDef {
  root: number;
  chord: number[];
}

const PROG: ChordDef[] = [
  { root: 92.5, chord: [N.A3, N.Cs4, N.Fs4] }, // F#m
  { root: 73.42, chord: [N.A3, N.D4, N.Fs4] }, // D
  { root: 110, chord: [N.A3, N.Cs4, N.E4] }, // A
  { root: 82.41, chord: [N.B3, N.E4, N.Gs4] }, // E
];

/* melodies on an 8th grid, 8 slots per bar, 0 = rest */
const MEL_CHORUS: number[][] = [
  [N.Cs5, 0, N.Cs5, N.B4, N.A4, 0, N.B4, 0],
  [N.A4, 0, N.A4, N.B4, N.Cs5, 0, 0, 0],
  [N.E5, 0, N.Cs5, 0, N.B4, N.A4, N.B4, 0],
  [N.Cs5, 0, N.B4, 0, N.A4, 0, 0, 0],
];
const MEL_VERSE: number[][] = [
  [N.A4, 0, 0, 0, N.Cs5, 0, 0, 0],
  [N.B4, 0, 0, 0, N.A4, 0, 0, 0],
  [N.Cs5, 0, 0, 0, N.E5, 0, 0, 0],
  [N.B4, 0, 0, 0, 0, 0, 0, 0],
];

/* note charts — one lane at a time keeps it one-thumb readable */
const CH_VERSE = ['1..2..3.', '1...2...', '3..1..2.', '1.2.3...'];
const CH_CHORUS = ['1.2.3.2.', '1.2.1.3.', '2.3.1.2.', '1.1.2.3.'];
const CH_FINAL = ['12.3.2.1', '1.23.2.3', '2.1.3.12', '1.2.3.1.'];

export type SongEvent =
  | [number, 'kick']
  | [number, 'clap']
  | [number, 'hat', number]
  | [number, 'bass', number, number]
  | [number, 'stab', number[], number]
  | [number, 'lead', number, number];

export interface Note {
  t: number;
  lane: number;
  hit: boolean;
  dead: boolean;
  el: HTMLDivElement | null;
}

export interface Song {
  events: SongEvent[];
  notes: Note[];
}

export function buildSong(): Song {
  const events: SongEvent[] = [];
  const notes: Note[] = [];

  for (let bar = 0; bar < BARS; bar++) {
    const sec = sectionOf(bar);
    const t0 = bar * BAR;
    const ch = PROG[bar % 4];
    const full = sec !== 'intro';

    /* drums — never stop, this is the floor the player can't lose */
    for (let b = 0; b < 4; b++) {
      const t = t0 + b * SPB;
      if (b === 0 || b === 2) events.push([t, 'kick']);
      if (b === 1 || b === 3) events.push([t, 'clap']);
      events.push([t, 'hat', 0]);
      events.push([t + SPB / 2, 'hat', b === 3 && sec !== 'intro' ? 1 : 0]);
      if (sec === 'final' || sec === 'chorus') events.push([t + SPB * 0.75, 'hat', 0]);
    }
    if (sec !== 'intro') events.push([t0 + SPB * 2.75, 'kick']);

    /* bass = DANCE layer */
    if (full) {
      [0, 1.5, 2, 3.5].forEach((b) => events.push([t0 + b * SPB, 'bass', ch.root, SPB * 0.42]));
    }
    /* chord stabs = ACT layer */
    if (full) {
      const hits = sec === 'verse' ? [0, 2] : [0, 1.5, 2.5, 3.5];
      hits.forEach((b) => events.push([t0 + b * SPB, 'stab', ch.chord, SPB * 0.5]));
    }
    /* lead = SING layer */
    if (sec === 'verse' || sec === 'chorus' || sec === 'final' || sec === 'outro') {
      const mel = (sec === 'verse' ? MEL_VERSE : MEL_CHORUS)[bar % 4];
      mel.forEach((f, i) => {
        if (f) events.push([t0 + (i * SPB) / 2, 'lead', f, SPB * 0.45]);
      });
    }
    if (sec === 'free') {
      [0, 1, 2, 3].forEach((b) => events.push([t0 + b * SPB, 'stab', ch.chord, SPB * 0.3]));
    }

    /* gameplay chart */
    const pat =
      sec === 'verse' ? CH_VERSE : sec === 'chorus' ? CH_CHORUS : sec === 'final' || sec === 'outro' ? CH_FINAL : null;
    if (pat) {
      const row = pat[bar % 4];
      for (let i = 0; i < 8; i++) {
        const c = row[i];
        if (c !== '.') notes.push({ t: t0 + (i * SPB) / 2, lane: +c - 1, hit: false, dead: false, el: null });
      }
    }
  }

  events.sort((a, b) => a[0] - b[0]);
  notes.sort((a, b) => a.t - b.t);
  return { events, notes };
}
