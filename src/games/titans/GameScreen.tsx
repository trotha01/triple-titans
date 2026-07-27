import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { monster } from '../../shared/monster';
import { TITANS } from './titans';
import { StoreFront } from './StoreFront';
import { Clouds } from '../../shared/Clouds';
import { PressButton } from '../../shared/PressButton';
import { GameEngine, LANE_X, type GameResults } from './engine';

const LANES_TOP = 58; // clears the HUD
const STOREFRONT_TOP = 496;
const STOREFRONT_H = 215;
const GROUND_H = 52; // the grey pavement strip at the very bottom
/** Lanes stop where the grey pavement begins, so they finish flush with the store. */
const LANES_H = STOREFRONT_TOP + STOREFRONT_H - GROUND_H - LANES_TOP;

export interface GameScreenHandle {
  start: () => void;
  tap: (lane: number) => void;
  resumeAudio: () => void;
}

interface GameScreenProps {
  onFinish: (results: GameResults) => void;
  /** the player quitting the run from the HUD */
  onStop: () => void;
}

export const GameScreen = forwardRef<GameScreenHandle, GameScreenProps>(function GameScreen({ onFinish, onStop }, ref) {
  const lanesRef = useRef<HTMLDivElement>(null);
  const crowdRef = useRef<HTMLDivElement>(null);
  const meterRef = useRef<HTMLDivElement>(null);
  const scoreRef = useRef<HTMLDivElement>(null);
  const comboRef = useRef<HTMLDivElement>(null);
  const bannerRef = useRef<HTMLDivElement>(null);
  const hypeRef = useRef<HTMLDivElement>(null);
  const laneEls = useRef<(HTMLDivElement | null)[]>([]);
  const titanEls = useRef<(HTMLDivElement | null)[]>([]);
  const ringEls = useRef<(HTMLDivElement | null)[]>([]);
  const padEls = useRef<(HTMLDivElement | null)[]>([]);

  const engineRef = useRef<GameEngine | null>(null);

  /* Press feedback is toggled straight on the node rather than through state:
     this fires on every beat, and re-rendering the board to move a pad 5px
     would be wasted work. */
  const press = (i: number) => padEls.current[i]?.classList.add('pressed');
  const release = (i: number) => padEls.current[i]?.classList.remove('pressed');

  useEffect(() => {
    const dom = {
      lanes: lanesRef.current!,
      laneEls: laneEls.current as HTMLDivElement[],
      titanEls: titanEls.current as HTMLDivElement[],
      ringEls: ringEls.current as HTMLDivElement[],
      crowd: crowdRef.current!,
      meter: meterRef.current!,
      score: scoreRef.current!,
      combo: comboRef.current!,
      banner: bannerRef.current!,
      hype: hypeRef.current!,
    };
    const engine = new GameEngine(dom, { onFinish });
    engineRef.current = engine;
    return () => engine.dispose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      start: () => engineRef.current?.start(),
      tap: (lane: number) => engineRef.current?.tap(lane),
      resumeAudio: () => engineRef.current?.resumeAudio(),
    }),
    [],
  );

  return (
    <>
      <Clouds />
      <StoreFront />

      <div className="absolute left-0 bottom-0" style={{ width: 400, height: 64 }} ref={crowdRef} />

      <div className="absolute left-0" style={{ top: 352, width: 400, height: 160, pointerEvents: 'none' }}>
        {TITANS.map((t, i) => (
          <div
            key={t.name}
            ref={(el) => {
              padEls.current[i] = el;
            }}
            className="titanpad"
            style={{ left: LANE_X[i] - 65 }}
          >
            <div
              ref={(el) => {
                titanEls.current[i] = el;
              }}
              className="titan"
              dangerouslySetInnerHTML={{ __html: monster(t.opt) }}
            />
          </div>
        ))}
        {TITANS.map((t, i) => (
          <div
            key={t.name}
            ref={(el) => {
              ringEls.current[i] = el;
            }}
            className="ring"
            style={{ left: LANE_X[i], borderColor: t.color }}
          />
        ))}
      </div>

      {/* Runs from below the HUD down to the top of the grey pavement
          (stage y 58 → 659), so the columns finish flush with the storefront. */}
      <div className="absolute left-0" style={{ top: LANES_TOP, width: 400, height: LANES_H }} ref={lanesRef}>
        <div id="hitline" />
        {TITANS.map((t, i) => (
          <div
            key={i}
            ref={(el) => {
              laneEls.current[i] = el;
            }}
            className="lane"
            style={{ left: i * 133.33 }}
            aria-label={`Tap ${t.name}`}
            /* Touch goes through touchstart — iOS Safari drops pointerdown on
               plain divs. Pointer events cover mouse/pen only, so a single tap
               can never fire both paths. */
            onTouchStart={(e) => {
              e.preventDefault();
              press(i);
              engineRef.current?.tap(i);
            }}
            onTouchEnd={() => release(i)}
            onTouchCancel={() => release(i)}
            onPointerDown={(e) => {
              if (e.pointerType === 'touch') return;
              e.preventDefault();
              press(i);
              engineRef.current?.tap(i);
            }}
            onPointerUp={(e) => {
              if (e.pointerType === 'touch') return;
              release(i);
            }}
            onPointerLeave={() => release(i)}
          >
            <div className="col" />
          </div>
        ))}
      </div>

      <div id="hypeglow" className="absolute inset-0 z-[4] pointer-events-none" ref={hypeRef} style={{ opacity: 0 }} />

      <div className="absolute left-0 top-0 z-[6] flex items-center gap-2 px-2.5 py-2" style={{ width: 400, height: 58 }}>
        <PressButton
          className="stopbtn disp"
          label="Stop playing and return to the title screen"
          onPress={() => {
            engineRef.current?.stop();
            onStop();
          }}
        >
          ■
        </PressButton>
        <div className="meterwrap">
          <div id="meter" ref={meterRef} />
          <b className="disp">CROWD</b>
        </div>
        <div id="score" className="disp" ref={scoreRef}>
          0
        </div>
      </div>

      <div
        id="combo"
        className="disp absolute left-0 right-0 z-[5] text-center text-2xl pointer-events-none"
        style={{ top: 70, opacity: 0 }}
        ref={comboRef}
      />
      <div
        id="banner"
        className="disp absolute left-0 right-0 z-[7] text-center text-4xl pointer-events-none"
        style={{ top: 180, opacity: 0 }}
        ref={bannerRef}
      />
    </>
  );
});
