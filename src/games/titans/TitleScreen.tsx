import { monster, type MonsterOptions } from '../../shared/monster';
import { Clouds } from '../../shared/Clouds';
import { StoreFront } from './StoreFront';
import { PressButton } from '../../shared/PressButton';

interface CastMember {
  x: number;
  s: number;
  o: Partial<MonsterOptions>;
}

const CAST: CastMember[] = [
  { x: 2, s: 0.62, o: { body: '#F2B233', belly: '#FBE3A8', mouth: 'open' } },
  { x: 44, s: 0.72, o: { body: '#E4529B', belly: '#FBD7E8', mouth: 'open', eyes: 'big', tilt: -5 } },
  { x: 96, s: 0.8, o: { body: '#4FA83E', belly: '#DCEFA8', horns: true, mouth: 'open' } },
  { x: 296, s: 0.78, o: { body: '#4E9C9C', belly: '#BFE3E0', mouth: 'open', eyes: 'big' } },
  { x: 248, s: 0.68, o: { body: '#E4529B', belly: '#FBD7E8', mohawk: '#7B45B8', mouth: 'open', tilt: 6 } },
  { x: 196, s: 0.62, o: { body: '#F0A8C8', belly: '#FBE3EE', mouth: 'grin' } },
  { x: 130, s: 1.0, o: { body: '#E8483F', belly: '#F2B233', tux: true, mouth: 'open', eyes: 'big', tongue: true } },
];

/* Outline passes, painted widest-first under the two-tone fill. */
const TITLE_LAYERS: [number, string | null][] = [
  [8, '#17101F'],
  [5.5, '#FFFFFF'],
  [0, null],
];

/* The wordmark is flowed along this arc, and a textPath silently drops
   whatever runs past the end of its path — which is what was clipping
   "TRIPLE TITANS" down to "IPLE TITA". The arc now spans nearly the full
   400px stage, and the type is sized to the length it actually has. */
const ARC = 'M10 124 Q200 32 390 124';
const TITLE_SIZE = 42;

interface TitleScreenProps {
  onPlay: () => void;
  onHome: () => void;
}

export function TitleScreen({ onPlay, onHome }: TitleScreenProps) {
  return (
    <div className="screen absolute inset-0 z-20 flex flex-col items-center">
      <Clouds />

      <div className="absolute left-0 right-0" style={{ bottom: 150, top: 150 }}>
        <svg viewBox="0 0 400 140" width={400} className="absolute top-0">
          <defs>
            <path id="arc" d={ARC} />
          </defs>
          {TITLE_LAYERS.map(([w, col], i) => (
            <text
              key={i}
              fontFamily="Arial Black,sans-serif"
              fontSize={TITLE_SIZE}
              letterSpacing={1}
              stroke={w ? col ?? undefined : undefined}
              strokeWidth={w ? w * 2 : undefined}
              strokeLinejoin={w ? 'round' : undefined}
              fill={w ? col ?? undefined : 'none'}
            >
              <textPath href="#arc" startOffset="50%" textAnchor="middle">
                TRIPLE TITANS
              </textPath>
            </text>
          ))}
          <text fontFamily="Arial Black,sans-serif" fontSize={TITLE_SIZE} letterSpacing={1}>
            <textPath href="#arc" startOffset="50%" textAnchor="middle">
              <tspan fill="#F0682E">TRIPLE</tspan>
              <tspan fill="#FFFFFF"> </tspan>
              <tspan fill="#2E9E3E">TITANS</tspan>
            </textPath>
          </text>
        </svg>
      </div>

      <div className="absolute left-0 right-0 bottom-0" style={{ height: 210 }}>
        {CAST.map((m, i) => (
          <div
            key={i}
            className="castm"
            style={{ left: m.x, transform: `scale(${m.s})`, transformOrigin: 'bottom left' }}
            dangerouslySetInnerHTML={{ __html: monster({ w: 140, ...m.o }) }}
          />
        ))}
      </div>

      <StoreFront />

      <div className="absolute left-0 right-0 flex items-center justify-center gap-2.5 px-3.5" style={{ bottom: 22 }}>
        <div className="chip dark">⚙</div>
        <PressButton className="btn disp" onPress={onPlay}>
          PLAY
        </PressButton>
        <div className="coin">
          <i />
          0
        </div>
        <PressButton className="chip" onPress={onHome}>
          🏬
        </PressButton>
      </div>
    </div>
  );
}
