import { INK, shade } from '../../shared/monster';

/* ================= DANCER GENERATOR ==================================
   Same language as monster.ts — thick ink outline, oversized eyes, flat
   colour. She is built from three pieces: a scalloped mass of red curls,
   a bodysuit torso filled with a psychedelic pattern, and a set of
   double-stroked limbs that swap out per pose. One pose per dance move.
   ==================================================================== */

export type Pose = 'idle' | 'up' | 'down' | 'left' | 'right' | 'hurt';

export interface DancerOptions {
  pose: Pose;
  w: number;
  tilt: number;
}

const SKIN = '#C98C63';
const SKIN_DK = '#A96C46';
const HAIR = '#C6412F';
const HAIR_DK = '#8E2A22';
const LIP = '#C2286B';

/* the bodysuit palette, straight off the reference photo */
const SUIT = ['#2A1A3A', '#E4529B', '#F2B233', '#4E9C9C', '#4FA83E', '#F0682E'];

/* pattern ids have to be unique: these strings get injected with innerHTML
   and several dancers can be on screen at once (home card + title + play). */
let uid = 0;

/** A closed blob whose edge is a ring of outward arcs — reads as curls. */
function curls(cx: number, cy: number, rx: number, ry: number, lobes: number, phase = 0): string {
  const pt = (i: number): [number, number] => {
    const a = phase + (i / lobes) * Math.PI * 2;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  };
  const [x0, y0] = pt(0);
  let d = `M${x0.toFixed(1)} ${y0.toFixed(1)}`;
  for (let i = 1; i <= lobes; i++) {
    const [px, py] = pt(i - 1);
    const [x, y] = pt(i);
    const r = (Math.hypot(x - px, y - py) * 0.62).toFixed(1);
    d += ` A${r} ${r} 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d + 'Z';
}

type XY = [number, number];

interface PoseSpec {
  arms: [string, string];
  hands: [XY, XY];
  legs: [string, string];
  /** foot placement: x, y, rotation */
  feet: [[number, number, number], [number, number, number]];
  head: number;
  /** vertical bob of the whole figure */
  lift: number;
}

const POSES: Record<Pose, PoseSpec> = {
  idle: {
    arms: ['M32 72 C16 84 12 100 20 112', 'M68 72 C84 82 90 98 82 110'],
    hands: [[20, 113], [82, 111]],
    legs: ['M43 120 C34 140 34 160 40 176', 'M57 120 C66 138 70 158 64 174'],
    feet: [[40, 180, -8], [64, 178, 8]],
    head: -3,
    lift: 0,
  },
  up: {
    arms: ['M32 72 C12 52 4 26 10 2', 'M68 72 C88 52 96 26 90 2'],
    hands: [[10, 0], [90, 0]],
    legs: ['M43 120 C39 142 39 162 41 180', 'M57 120 C61 142 61 162 59 180'],
    feet: [[41, 183, -6], [59, 183, 6]],
    head: 0,
    lift: -6,
  },
  down: {
    arms: ['M32 74 C8 80 -4 96 0 114', 'M68 74 C92 80 104 96 100 114'],
    hands: [[0, 116], [100, 116]],
    legs: ['M43 122 C24 130 18 150 30 164', 'M57 122 C76 130 82 150 70 164'],
    feet: [[30, 168, -14], [70, 168, 14]],
    head: 4,
    lift: 12,
  },
  left: {
    arms: ['M32 72 C6 64 -16 66 -32 76', 'M68 72 C82 84 80 100 70 112'],
    hands: [[-33, 77], [70, 114]],
    legs: ['M43 120 C22 136 6 148 -8 156', 'M57 120 C66 142 70 162 64 178'],
    feet: [[-11, 158, -30], [64, 182, 8]],
    head: -10,
    lift: 4,
  },
  right: {
    arms: ['M32 72 C48 88 70 88 86 76', 'M68 72 C54 56 32 54 18 62'],
    hands: [[87, 74], [17, 61]],
    legs: ['M43 120 C45 142 49 162 55 178', 'M57 120 C69 136 81 152 94 160'],
    feet: [[56, 182, 10], [97, 162, 26]],
    head: 12,
    lift: -2,
  },
  hurt: {
    arms: ['M32 72 C14 58 8 40 16 26', 'M68 72 C86 58 92 40 84 26'],
    hands: [[16, 24], [84, 24]],
    legs: ['M43 120 C32 138 26 158 30 174', 'M57 120 C72 132 86 148 94 158'],
    feet: [[29, 177, -18], [97, 160, 22]],
    head: -14,
    lift: 2,
  },
};

/** The psychedelic bodysuit fill — used for the torso and as a limb stroke. */
function suitPattern(id: string): string {
  return `<pattern id="${id}" width="30" height="30" patternUnits="userSpaceOnUse"
      patternTransform="rotate(24)">
    <rect width="30" height="30" fill="${SUIT[0]}"/>
    <circle cx="8" cy="9" r="9" fill="${SUIT[1]}"/>
    <path d="M0 22 Q14 10 30 24 L30 30 L0 30 Z" fill="${SUIT[3]}"/>
    <circle cx="24" cy="6" r="6" fill="${SUIT[2]}"/>
    <path d="M30 12 Q20 18 24 30 L30 30 Z" fill="${SUIT[4]}"/>
    <path d="M0 0 Q10 10 0 16 Z" fill="${SUIT[5]}"/>
  </pattern>`;
}

export function dancer(opts: Partial<DancerOptions> = {}): string {
  const o: DancerOptions = { pose: 'idle', w: 120, tilt: 0, ...opts };
  const P = POSES[o.pose];
  const id = `sut${uid++}`;
  const fill = `url(#${id})`;
  const S = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;

  /* limbs: fat ink stroke, then the suit stroke on top — same trick as the
     monster arms, which is what keeps the two casts looking related. */
  const limb = (d: string, wide = 15) =>
    `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${wide}" stroke-linecap="round"/>
     <path d="${d}" fill="none" stroke="${fill}" stroke-width="${wide - 6}" stroke-linecap="round"/>`;

  const hand = ([x, y]: XY) => `<circle cx="${x}" cy="${y}" r="7.5" fill="${SKIN}" ${S}/>`;

  const foot = ([x, y, r]: [number, number, number]) =>
    `<ellipse cx="${x}" cy="${y}" rx="15" ry="9" fill="${SUIT[1]}" ${S}
       transform="rotate(${r} ${x} ${y})"/>`;

  const torso = `M32 60 C25 76 32 88 35 98 C31 110 27 116 30 124 L70 124
                 C73 116 69 110 65 98 C68 88 75 76 68 60 Z`;

  let p = `<defs>${suitPattern(id)}</defs>`;

  /* --- back hair: the silhouette's defining feature, wider than she is.
         two nearly-equal layers, so the darker one only peeks out as a rim --- */
  p += `<path d="${curls(50, 46, 44, 47, 15, 0.3)}" fill="${HAIR_DK}" ${S}/>`;
  p += `<path d="${curls(50, 44, 41, 43.5, 13, 1.1)}" fill="${HAIR}" ${S}/>`;

  /* --- limbs behind the body --- */
  p += limb(P.arms[1]) + hand(P.hands[1]);
  p += limb(P.legs[1]) + foot(P.feet[1]);

  /* --- torso --- */
  p += `<path d="${torso}" fill="${fill}" ${S}/>`;
  /* neck */
  p += `<path d="M44 50 L44 64 L56 64 L56 50 Z" fill="${SKIN_DK}" ${S}/>`;

  /* --- head --- */
  p += `<g transform="rotate(${P.head} 50 44)">
    <ellipse cx="50" cy="42" rx="20" ry="23" fill="${SKIN}" ${S}/>
    <path d="${curls(50, 28, 29, 22, 9, 0.6)}" fill="${HAIR}" ${S}/>
    <path d="M22 40 C24 16 42 4 62 8 C78 12 86 22 88 34 C76 18 56 12 44 20
             C36 25 28 32 22 40 Z" fill="${HAIR}" ${S}/>
    <circle cx="41" cy="43" r="8" fill="#FFFDF6" ${S}/>
    <circle cx="60" cy="42" r="8" fill="#FFFDF6" ${S}/>
    <circle cx="43" cy="44" r="3.6" fill="${INK}"/>
    <circle cx="62" cy="43" r="3.6" fill="${INK}"/>
    <path d="M31 36 C35 31 44 31 48 35" fill="none" stroke="${INK}"
          stroke-width="4" stroke-linecap="round"/>
    <path d="M53 35 C57 30 66 31 70 36" fill="none" stroke="${INK}"
          stroke-width="4" stroke-linecap="round"/>
    <path d="M42 57 C46 63 56 63 60 56 C56 61 46 61 42 57 Z" fill="${LIP}"
          stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="27" cy="52" r="4" fill="${shade(SUIT[2], 0.15)}" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="73" cy="51" r="4" fill="${shade(SUIT[2], 0.15)}" stroke="${INK}" stroke-width="2.5"/>
  </g>`;

  /* --- limbs in front --- */
  p += limb(P.legs[0]) + foot(P.feet[0]);
  p += limb(P.arms[0]) + hand(P.hands[0]);

  return `<svg viewBox="-40 -14 180 214" width="${o.w}"
    style="display:block;overflow:visible;transform:rotate(${o.tilt}deg) translateY(${P.lift}px)">${p}</svg>`;
}
