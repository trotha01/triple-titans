export const INK = '#17101F';

export interface MonsterOptions {
  body: string;
  belly: string;
  w: number;
  mouth: 'open' | 'grin';
  eyes: 'wide' | 'big';
  horns: boolean;
  mohawk: string | null;
  tux: boolean;
  arms: boolean;
  tongue: boolean;
  tilt: number;
  dull: boolean;
}

const DEFAULTS: MonsterOptions = {
  body: '#E8483F',
  belly: '#F9D9C6',
  w: 100,
  mouth: 'open',
  eyes: 'wide',
  horns: false,
  mohawk: null,
  tux: false,
  arms: true,
  tongue: false,
  tilt: 0,
  dull: false,
};

export function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) =>
    Math.max(0, Math.min(255, Math.round(c + (amt < 0 ? c : 255 - c) * amt)));
  return (
    '#' +
    [f(n >> 16), f((n >> 8) & 255), f(n & 255)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

/* ================= MONSTER GENERATOR =================================
   One parametric builder draws the whole cast: title lineup, the three
   titans, the falling demons and the converted crowd. Same silhouette
   language everywhere — thick ink outline, googly eyes, dumb grin.
   ==================================================================== */
export function monster(opts: Partial<MonsterOptions>): string {
  const o: MonsterOptions = { ...DEFAULTS, ...opts };
  const b = o.dull ? shade(o.body, -0.42) : o.body;
  const bel = o.dull ? shade(o.belly, -0.35) : o.belly;
  const S = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  let p = '';

  if (o.horns) {
    p += `<path d="M24 20 L16 -2 L38 12 Z" fill="${shade(b, -0.25)}" ${S}/>
                    <path d="M76 20 L84 -2 L62 12 Z" fill="${shade(b, -0.25)}" ${S}/>`;
  }
  if (o.mohawk) {
    p += `<path d="M28 18 L34 -4 L44 14 L50 -10 L58 14 L68 -4 L72 20 Z" fill="${o.mohawk}" ${S}/>`;
  }

  /* arms */
  if (o.arms) {
    p += `<path d="M14 62 C-1 66 -3 82 8 88" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
                   <path d="M14 62 C-1 66 -3 82 8 88" fill="none" stroke="${b}" stroke-width="7" stroke-linecap="round"/>
                   <path d="M86 62 C101 66 103 82 92 88" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
                   <path d="M86 62 C101 66 103 82 92 88" fill="none" stroke="${b}" stroke-width="7" stroke-linecap="round"/>`;
  }
  /* feet */
  p += `<ellipse cx="34" cy="112" rx="17" ry="10" fill="${shade(b, -0.2)}" ${S}/>
        <ellipse cx="66" cy="112" rx="17" ry="10" fill="${shade(b, -0.2)}" ${S}/>`;
  /* body */
  p += `<path d="M50 6 C76 6 92 26 92 54 C92 88 77 108 50 108 C23 108 8 88 8 54 C8 26 24 6 50 6 Z"
          fill="${b}" ${S}/>`;
  /* belly / shirt */
  if (o.tux) {
    p += `<path d="M50 44 L30 60 L34 104 L66 104 L70 60 Z" fill="#FBF6EE" ${S}/>
          <path d="M50 44 L36 56 L50 66 L64 56 Z" fill="${shade(b, -0.55)}" ${S}/>
          <path d="M42 62 L50 68 L58 62 L54 74 L46 74 Z" fill="${o.belly}" ${S}/>`;
  } else {
    p += `<ellipse cx="50" cy="76" rx="24" ry="24" fill="${bel}" ${S}/>`;
  }
  /* mouth */
  if (o.mouth === 'open') {
    p += `<path d="M30 40 C30 34 70 34 70 40 C70 66 61 78 50 78 C39 78 30 66 30 40 Z" fill="#7E1B33" ${S}/>
          <path d="M32 40 L38 50 L44 40 L50 50 L56 40 L62 50 L68 40 Z" fill="#FFF8EE" stroke="none"/>`;
    if (o.tongue) {
      p += `<ellipse cx="50" cy="70" rx="11" ry="8" fill="#F0688E" stroke="${INK}" stroke-width="3"/>`;
    }
  } else {
    p += `<path d="M32 52 C40 66 60 66 68 52" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
  }
  /* eyes */
  const e = o.eyes === 'big' ? 15 : 12;
  p += `<circle cx="35" cy="30" r="${e}" fill="#FFFDF6" ${S}/>
        <circle cx="66" cy="27" r="${e}" fill="#FFFDF6" ${S}/>
        <circle cx="37" cy="32" r="${e * 0.42}" fill="${INK}"/>
        <circle cx="68" cy="29" r="${e * 0.42}" fill="${INK}"/>`;

  return `<svg viewBox="-6 -14 112 134" width="${o.w}" style="display:block;overflow:visible;
    transform:rotate(${o.tilt}deg)">${p}</svg>`;
}

export interface Titan {
  name: string;
  color: string;
  opt: Partial<MonsterOptions>;
}

/* the three titans, one per lane */
export const TITANS: Titan[] = [
  {
    name: 'SING',
    color: '#E8483F',
    opt: { body: '#E8483F', belly: '#F2B233', w: 120, tux: true, mouth: 'open', eyes: 'big', tongue: true },
  },
  {
    name: 'DANCE',
    color: '#4FA83E',
    opt: { body: '#4FA83E', belly: '#DCEFA8', w: 118, mouth: 'open', horns: true },
  },
  {
    name: 'ACT',
    color: '#E4529B',
    opt: { body: '#E4529B', belly: '#FBD7E8', w: 116, mouth: 'grin', eyes: 'big', mohawk: '#7B45B8' },
  },
];
