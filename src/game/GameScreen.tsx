import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { monster, TITANS } from './monster';
import { StoreFront } from './StoreFront';
import { Clouds } from './Clouds';
import { GameEngine, LANE_X, type GameResults } from './engine';

export interface GameScreenHandle {
  start: () => void;
  tap: (lane: number) => void;
  resumeAudio: () => void;
}

interface GameScreenProps {
  onFinish: (results: GameResults) => void;
}

export const GameScreen = forwardRef<GameScreenHandle, GameScreenProps>(function GameScreen({ onFinish }, ref) {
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

  const engineRef = useRef<GameEngine | null>(null);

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
              titanEls.current[i] = el;
            }}
            className="titan"
            style={{ left: LANE_X[i] - 65 }}
            dangerouslySetInnerHTML={{ __html: monster(t.opt) }}
          />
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

      <div className="absolute left-0" style={{ top: 58, width: 400, height: 452 }} ref={lanesRef}>
        <div id="hitline" />
        {TITANS.map((_, i) => (
          <div
            key={i}
            ref={(el) => {
              laneEls.current[i] = el;
            }}
            className="lane"
            style={{ left: i * 133.33 }}
            /* iOS Safari is unreliable about delivering pointerdown to plain
               divs; touchstart always lands. Pointer events are restricted to
               mouse/pen so the two paths can never double-fire on one tap. */
            onTouchStart={(e) => {
              e.preventDefault();
              engineRef.current?.tap(i);
            }}
            onPointerDown={(e) => {
              if (e.pointerType === 'touch') return;
              e.preventDefault();
              engineRef.current?.tap(i);
            }}
          >
            <div className="col" />
          </div>
        ))}
      </div>

      <div id="hypeglow" className="absolute inset-0 z-[4] pointer-events-none" ref={hypeRef} style={{ opacity: 0 }} />

      <div className="absolute left-0 top-0 z-[6] flex items-center gap-2 px-2.5 py-2" style={{ width: 400, height: 58 }}>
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
