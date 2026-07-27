import { useEffect, useRef, useState } from 'react';
import { GameScreen, type GameScreenHandle } from './GameScreen';
import { TitleScreen } from './TitleScreen';
import { ResultsScreen } from './ResultsScreen';
import { useStageFit } from '../../shared/useStageFit';
import type { GameResults } from './engine';

type Screen = 'title' | 'playing' | 'results';

const KEY_LANE: Record<string, number> = {
  a: 0,
  s: 1,
  d: 2,
  ArrowLeft: 0,
  ArrowDown: 1,
  ArrowRight: 2,
};

interface GameProps {
  onHome: () => void;
}

export function Game({ onHome }: GameProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<GameScreenHandle>(null);
  const [screen, setScreen] = useState<Screen>('title');
  const [results, setResults] = useState<GameResults | null>(null);

  useStageFit(stageRef);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const lane = KEY_LANE[e.key];
      if (lane !== undefined && !e.repeat) gameRef.current?.tap(lane);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    function onVisibilityChange() {
      if (document.visibilityState === 'visible') gameRef.current?.resumeAudio();
    }
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  function handlePlay() {
    setScreen('playing');
    gameRef.current?.start();
  }

  function handleFinish(r: GameResults) {
    setResults(r);
    setScreen('results');
  }

  function handleHome() {
    setScreen('title');
  }

  return (
    <div className="absolute inset-0 overflow-hidden">
      <div
        ref={stageRef}
        className="absolute top-0 left-0 overflow-hidden bg-gradient-to-b from-[var(--sky-1)] via-[var(--sky-2)] to-[var(--sky-3)]"
        style={{ width: 400, height: 711, transformOrigin: 'top left' }}
      >
        <GameScreen ref={gameRef} onFinish={handleFinish} onStop={handleHome} />
        {screen === 'title' && <TitleScreen onPlay={handlePlay} onHome={onHome} />}
        {screen === 'results' && results && (
          <ResultsScreen results={results} onPlayAgain={handlePlay} onHome={handleHome} />
        )}
      </div>
    </div>
  );
}
