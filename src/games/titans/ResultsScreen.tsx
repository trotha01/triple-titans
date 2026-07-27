import type { GameResults } from './engine';
import { PressButton } from '../../shared/PressButton';

interface ResultsScreenProps {
  results: GameResults;
  onPlayAgain: () => void;
  onHome: () => void;
}

const MIX_LABELS = ['SING', 'DANCE', 'ACT'];
const MIX_COLORS = ['var(--coral)', 'var(--grass)', 'var(--berry)'];

export function ResultsScreen({ results, onPlayAgain, onHome }: ResultsScreenProps) {
  return (
    <div className="screen absolute inset-0 z-20 flex flex-col items-center justify-center gap-3.5 p-6" id="res">
      <div className="disp" style={{ fontSize: 30, textShadow: '3px 3px 0 var(--ink)' }}>
        SHOW&apos;S OVER!
      </div>
      <div className="stars disp">
        {'★'.repeat(results.stars)
          .padEnd(3, '☆')
          .split('')
          .map((c, i) => (
            <span key={i} style={{ color: c === '★' ? '#FFD84A' : '#5B4477' }}>
              {c}
            </span>
          ))}
      </div>
      <div className="w-full">
        <div className="rrow">
          <span>Score</span>
          <b>{results.score.toLocaleString()}</b>
        </div>
        <div className="rrow">
          <span>Demons won over</span>
          <b>{results.converted}</b>
        </div>
        <div className="rrow">
          <span>Best combo</span>
          <b>{results.bestCombo}</b>
        </div>
        <div className="rrow">
          <span>Perfect taps</span>
          <b>{results.perfect}</b>
        </div>
      </div>
      <div className="flex w-full flex-col gap-1.5 mt-0.5">
        <div className="disp text-[11px] tracking-[2px] opacity-75">YOUR MIX</div>
        {MIX_LABELS.map((label, i) => (
          <div className="mixrow" key={label}>
            <span style={{ width: 52 }}>{label}</span>
            <div className="mixbar">
              <i style={{ width: `${results.mix[i]}%`, background: MIX_COLORS[i] }} />
            </div>
          </div>
        ))}
      </div>
      <div className="flex gap-2.5 mt-1.5">
        <PressButton className="btn alt disp" onPress={onPlayAgain}>
          PLAY AGAIN
        </PressButton>
        <PressButton className="btn alt disp" style={{ background: '#6A4B9E', boxShadow: '0 6px 0 #3B2861' }} onPress={onHome}>
          TITLE
        </PressButton>
      </div>
    </div>
  );
}
