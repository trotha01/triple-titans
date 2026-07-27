import { Clouds } from '../../shared/Clouds';
import { PressButton } from '../../shared/PressButton';
import { dancer } from './dancer';
import { DEMONS, DIRS, chevron } from './demons';

const TITLE_LAYERS: [number, string][] = [
  [10, '#17101F'],
  [7, '#FFFFFF'],
];

const ARROW: Record<string, string> = { up: '↑', down: '↓', left: '←', right: '→' };

interface DiscoTitleProps {
  onPlay: () => void;
  onHome: () => void;
}

export function DiscoTitle({ onPlay, onHome }: DiscoTitleProps) {
  return (
    <div className="d-title-sky absolute inset-0 z-20 flex flex-col items-center">
      <Clouds />

      <div className="absolute left-0 right-0" style={{ top: 22 }}>
        <svg viewBox="0 0 400 130" width={400}>
          <defs>
            <path id="d-arc" d="M22 104 Q200 8 378 104" />
          </defs>
          {TITLE_LAYERS.map(([w, col], i) => (
            <text
              key={i}
              fontFamily="Arial Black,sans-serif"
              fontSize={42}
              stroke={col}
              strokeWidth={w * 2}
              strokeLinejoin="round"
              fill={col}
            >
              <textPath href="#d-arc" startOffset="50%" textAnchor="middle">
                DEMON DISCO
              </textPath>
            </text>
          ))}
          <text fontFamily="Arial Black,sans-serif" fontSize={42}>
            <textPath href="#d-arc" startOffset="50%" textAnchor="middle">
              <tspan fill="#E4529B">DEMON</tspan>
              <tspan fill="#FFFFFF"> </tspan>
              <tspan fill="#F2B233">DISCO</tspan>
            </textPath>
          </text>
        </svg>
      </div>

      {/* the move list doubles as the whole tutorial */}
      <div
        className="absolute flex flex-col gap-1.5"
        style={{ left: 18, right: 18, top: 148 }}
      >
        {DIRS.map((dir) => (
          <div key={dir} className="d-tile">
            <div className="d-movekey disp">{ARROW[dir]}</div>
            <div
              style={{ width: 40, flex: 'none' }}
              dangerouslySetInnerHTML={{ __html: chevron(dir, DEMONS[dir].color, 34) }}
            />
            <b className="disp" style={{ fontSize: 15, color: '#fff' }}>
              {DEMONS[dir].move}
            </b>
          </div>
        ))}
      </div>

      <div
        className="absolute"
        style={{ left: 125, bottom: 80 }}
        dangerouslySetInnerHTML={{ __html: dancer({ pose: "up", w: 150 }) }}
      />

      <div
        className="absolute left-0 right-0 flex items-center justify-center gap-2.5 px-3.5"
        style={{ bottom: 22 }}
      >
        <PressButton className="btn disp" onPress={onPlay}>
          PLAY
        </PressButton>
        <PressButton className="chip" onPress={onHome}>
          🏬
        </PressButton>
      </div>
    </div>
  );
}
