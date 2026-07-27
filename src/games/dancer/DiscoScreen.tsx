import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { Clouds } from '../../shared/Clouds';
import { PressButton } from '../../shared/PressButton';
import { Street } from './Street';
import { DiscoEngine, type DiscoResults } from './engine';
import { useSwipe } from './useSwipe';

export interface DiscoScreenHandle {
  start: () => void;
  resumeAudio: () => void;
}

interface DiscoScreenProps {
  onFinish: (results: DiscoResults) => void;
  /** the player quitting the run from the HUD */
  onStop: () => void;
}

export const DiscoScreen = forwardRef<DiscoScreenHandle, DiscoScreenProps>(function DiscoScreen(
  { onFinish, onStop },
  ref,
) {
  const fieldRef = useRef<HTMLDivElement>(null);
  const dancerRef = useRef<HTMLDivElement>(null);
  const meterRef = useRef<HTMLDivElement>(null);
  const scoreRef = useRef<HTMLDivElement>(null);
  const comboRef = useRef<HTMLDivElement>(null);
  const bannerRef = useRef<HTMLDivElement>(null);
  const dangerRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const layerEls = useRef<(HTMLDivElement | null)[]>([]);

  const engineRef = useRef<DiscoEngine | null>(null);

  useEffect(() => {
    const engine = new DiscoEngine(
      {
        field: fieldRef.current!,
        dancer: dancerRef.current!,
        layers: layerEls.current as HTMLDivElement[],
        meter: meterRef.current!,
        score: scoreRef.current!,
        combo: comboRef.current!,
        banner: bannerRef.current!,
        danger: dangerRef.current!,
      },
      onFinish,
    );
    engineRef.current = engine;
    return () => engine.dispose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useSwipe(surfaceRef, (dir) => engineRef.current?.swipe(dir));

  useImperativeHandle(
    ref,
    () => ({
      start: () => engineRef.current?.start(),
      resumeAudio: () => engineRef.current?.resumeAudio(),
    }),
    [],
  );

  return (
    <>
      <Clouds />
      <Street
        layerRef={(i) => (el) => {
          layerEls.current[i] = el;
        }}
      />

      <div className="d-field" ref={fieldRef} />
      <div className="d-dancer" ref={dancerRef} />
      <div className="d-danger" ref={dangerRef} />

      {/* Above the swipe sheet (z-8), but transparent to pointers except for
          the stop button itself — otherwise the HUD would eat every swipe
          that happened to start in the top strip. */}
      <div
        className="absolute left-0 top-0 z-[9] flex items-center gap-2 px-2.5 py-2 pointer-events-none"
        style={{ width: 400, height: 58 }}
      >
        <PressButton
          className="stopbtn disp pointer-events-auto"
          label="Stop playing and return to the title screen"
          onPress={() => {
            engineRef.current?.stop();
            onStop();
          }}
        >
          ■
        </PressButton>
        <div className="meterwrap">
          <div id="meter" ref={meterRef} style={{ width: '0%' }} />
          <b className="disp">STREET</b>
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
        className="disp absolute left-0 right-0 z-[7] text-center text-3xl pointer-events-none"
        style={{ top: 170, opacity: 0 }}
        ref={bannerRef}
      />
      <div className="d-hint disp">SWIPE THE MOVE OVER HER HEAD</div>

      {/* Swipes are read off this transparent sheet covering the whole stage —
          the move is what matters, not where on screen it happened. */}
      <div className="d-surface" ref={surfaceRef} />
    </>
  );
});
