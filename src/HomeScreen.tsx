import { useRef } from 'react';
import { Clouds } from './shared/Clouds';
import { PressButton } from './shared/PressButton';
import { useStageFit } from './shared/useStageFit';
import { monster } from './shared/monster';
import { TITANS } from './games/titans/titans';
import { dancer } from './games/dancer/dancer';
import { DEMONS } from './games/dancer/demons';
import type { Route } from './router';
import './home.css';

const TITLE_LAYERS: [number, string][] = [
  [9, '#17101F'],
  [6, '#FFFFFF'],
];

interface GameCard {
  route: Route;
  title: string;
  sub: string;
  tag: string;
  art: string;
}

const CARDS: GameCard[] = [
  {
    route: '/titans',
    title: 'TRIPLE TITANS',
    sub: 'Tap the beat, win over the demons',
    tag: 'RHYTHM',
    art: TITANS.map(
      (t, i) =>
        `<div class="h-art" style="left:${i * 58}px;z-index:${i === 1 ? 3 : 1}">
           ${monster({ ...t.opt, w: i === 1 ? 92 : 78 })}
         </div>`,
    ).join(''),
  },
  {
    route: '/disco',
    title: 'DEMON DISCO',
    sub: 'Swipe the move, dance them down',
    tag: 'RUNNER',
    art:
      `<div class="h-art" style="left:0;z-index:3">${dancer({ pose: 'up', w: 118 })}</div>` +
      `<div class="h-art" style="left:96px;z-index:1">${monster({ ...DEMONS.up.opt, w: 74, dull: true })}</div>`,
  },
];

const STREET_CAST = [
  { x: 6, w: 62, o: { body: '#F2B233', belly: '#FBE3A8', mouth: 'grin' as const } },
  { x: 92, w: 74, o: { body: '#4E9C9C', belly: '#BFE3E0', mouth: 'open' as const, horns: true } },
  { x: 196, w: 66, o: { body: '#E4529B', belly: '#FBD7E8', mouth: 'open' as const, eyes: 'big' as const } },
  { x: 278, w: 80, o: { body: '#7B45B8', belly: '#D8C6E8', mohawk: '#F2B233', mouth: 'open' as const } },
];

interface HomeScreenProps {
  onPick: (route: Route) => void;
}

export function HomeScreen({ onPick }: HomeScreenProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  useStageFit(stageRef);

  return (
    <div className="absolute inset-0 overflow-hidden">
      <div
        ref={stageRef}
        className="h-sky absolute top-0 left-0 overflow-hidden"
        style={{ width: 400, height: 711, transformOrigin: 'top left' }}
      >
        <Clouds />

        <div className="absolute left-0 right-0" style={{ top: 18 }}>
          <svg viewBox="0 0 400 118" width={400}>
            <defs>
              <path id="h-arc" d="M24 96 Q200 10 376 96" />
            </defs>
            {TITLE_LAYERS.map(([w, col], i) => (
              <text
                key={i}
                fontFamily="Arial Black,sans-serif"
                fontSize={33}
                stroke={col}
                strokeWidth={w * 2}
                strokeLinejoin="round"
                fill={col}
              >
                <textPath href="#h-arc" startOffset="50%" textAnchor="middle">
                  GOODBYE WORLD
                </textPath>
              </text>
            ))}
            <text fontFamily="Arial Black,sans-serif" fontSize={33}>
              <textPath href="#h-arc" startOffset="50%" textAnchor="middle">
                <tspan fill="#F0682E">GOODBYE</tspan>
                <tspan fill="#FFFFFF"> </tspan>
                <tspan fill="#2E9E3E">WORLD</tspan>
              </textPath>
            </text>
          </svg>
          <div className="h-kicker disp">ARCADE</div>
        </div>

        <div className="absolute flex flex-col gap-3.5" style={{ left: 18, right: 18, top: 168 }}>
          {CARDS.map((c) => (
            <PressButton key={c.route} className="h-card" onPress={() => onPick(c.route)}>
              <span className="h-cardart" dangerouslySetInnerHTML={{ __html: c.art }} />
              <span className="h-cardtext">
                <b className="disp">{c.title}</b>
                <i>{c.sub}</i>
                <em className="disp">{c.tag}</em>
              </span>
            </PressButton>
          ))}

          <div className="h-card h-soon">
            <span className="h-cardtext">
              <b className="disp">GAME THREE</b>
              <i>Coming soon</i>
            </span>
          </div>
        </div>

        {/* the cast loitering on the pavement, so the bottom of the page
            belongs to the same street the games are set on */}
        <div className="h-street">
          {STREET_CAST.map((m, i) => (
            <div
              key={i}
              className="h-loiter"
              style={{ left: m.x, animationDelay: `${-i * 0.37}s` }}
              dangerouslySetInnerHTML={{ __html: monster({ ...m.o, w: m.w }) }}
            />
          ))}
        </div>
        <div className="h-pave" />
      </div>
    </div>
  );
}
