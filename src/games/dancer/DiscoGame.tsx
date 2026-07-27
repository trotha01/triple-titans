import { useEffect, useRef, useState } from 'react';
import { useStageFit } from '../../shared/useStageFit';
import { DiscoScreen, type DiscoScreenHandle } from './DiscoScreen';
import { DiscoTitle } from './DiscoTitle';
import { DiscoResults } from './DiscoResults';
import type { DiscoResults as Results } from './engine';
import './dancer.css';

type Screen = 'title' | 'playing' | 'results';

interface DiscoGameProps {
  onHome: () => void;
}

export function DiscoGame({ onHome }: DiscoGameProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<DiscoScreenHandle>(null);
  const [screen, setScreen] = useState<Screen>('title');
  const [results, setResults] = useState<Results | null>(null);

  useStageFit(stageRef);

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

  function handleFinish(r: Results) {
    setResults(r);
    setScreen('results');
  }

  return (
    <div className="absolute inset-0 overflow-hidden">
      <div
        ref={stageRef}
        className="absolute top-0 left-0 overflow-hidden"
        style={{
          width: 400,
          height: 711,
          transformOrigin: 'top left',
          background: 'linear-gradient(180deg,#2A1A3A,#6D3A9E 52%,#C76FAE)',
        }}
      >
        <DiscoScreen ref={gameRef} onFinish={handleFinish} onStop={() => setScreen('title')} />
        {screen === 'title' && <DiscoTitle onPlay={handlePlay} onHome={onHome} />}
        {screen === 'results' && results && (
          <DiscoResults
            results={results}
            onPlayAgain={handlePlay}
            onTitle={() => setScreen('title')}
          />
        )}
      </div>
    </div>
  );
}
