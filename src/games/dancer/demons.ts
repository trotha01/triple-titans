import { monster, shade, INK, type MonsterOptions } from '../../shared/monster';

/* ================= THE DEMON ROSTER ==================================
   Same cast as Triple Titans, different job: here each demon is beaten by
   one specific dance move. The chevron badge over its head — not the
   colour — is what a player actually reads at speed.
   ==================================================================== */

export type Dir = 'up' | 'down' | 'left' | 'right';

export const DIRS: Dir[] = ['up', 'down', 'left', 'right'];

export interface DemonKind {
  dir: Dir;
  /** the dance move that beats it */
  move: string;
  color: string;
  opt: Partial<MonsterOptions>;
}

export const DEMONS: Record<Dir, DemonKind> = {
  up: {
    dir: 'up',
    move: 'HANDS UP',
    color: '#E8483F',
    opt: { body: '#E8483F', belly: '#C9B6D8', horns: true, mouth: 'open', eyes: 'wide' },
  },
  down: {
    dir: 'down',
    move: 'THE DROP',
    color: '#7B45B8',
    opt: { body: '#7B45B8', belly: '#D8C6E8', mohawk: '#F2B233', mouth: 'open', eyes: 'big' },
  },
  left: {
    dir: 'left',
    move: 'SLIDE',
    color: '#4FA83E',
    opt: { body: '#4FA83E', belly: '#DCEFA8', tux: true, mouth: 'grin', eyes: 'wide' },
  },
  right: {
    dir: 'right',
    move: 'SPIN',
    color: '#E4529B',
    opt: { body: '#E4529B', belly: '#FBD7E8', mouth: 'open', eyes: 'big', tongue: true },
  },
};

/** rotation that points the badge chevron the right way (base art points up) */
const BADGE_ROT: Record<Dir, number> = { up: 0, down: 180, left: -90, right: 90 };

/** The direction cue that floats above a demon's head. */
export function chevron(dir: Dir, color: string, w = 40): string {
  return `<svg viewBox="-4 -4 48 48" width="${w}" style="display:block;overflow:visible">
    <g transform="rotate(${BADGE_ROT[dir]} 20 20)">
      <circle cx="20" cy="20" r="18" fill="${shade(color, 0.25)}" stroke="${INK}" stroke-width="4"/>
      <path d="M20 8 L32 22 L25 22 L25 32 L15 32 L15 22 L8 22 Z"
            fill="#FFFDF6" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    </g>
  </svg>`;
}

/** Demon art. Dull while it's still a threat, bright once it's been danced down. */
export function demonSvg(kind: DemonKind, dull: boolean, w = 92, tilt = 0): string {
  return monster({ ...kind.opt, w, tilt, dull });
}
