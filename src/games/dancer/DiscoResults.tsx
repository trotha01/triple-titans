import { PressButton } from '../../shared/PressButton';
import { dancer } from './dancer';
import type { DiscoResults as Results } from './engine';

interface DiscoResultsProps {
  results: Results;
  onPlayAgain: () => void;
  onTitle: () => void;
}

export function DiscoResults({ results, onPlayAgain, onTitle }: DiscoResultsProps) {
  return (
    <div
      className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3.5 p-6"
      id="res"
    >
      <div className="disp" style={{ fontSize: 26, textShadow: '3px 3px 0 var(--ink)' }}>
        {results.survived ? 'YOU MADE IT!' : 'OUT OF ROAD!'}
      </div>
      <div
        dangerouslySetInnerHTML={{
          __html: dancer({ pose: results.survived ? 'up' : 'hurt', w: 130 }),
        }}
      />
      <div className="stars disp">
        {'★'
          .repeat(results.stars)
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
          <span>Demons danced down</span>
          <b>{results.defeated}</b>
        </div>
        <div className="rrow">
          <span>Best combo</span>
          <b>{results.bestCombo}</b>
        </div>
        <div className="rrow">
          <span>Distance</span>
          <b>{results.distance} m</b>
        </div>
      </div>
      <div className="flex gap-2.5 mt-1.5">
        <PressButton className="btn alt disp" onPress={onPlayAgain}>
          PLAY AGAIN
        </PressButton>
        <PressButton
          className="btn alt disp"
          style={{ background: '#6A4B9E', boxShadow: '0 6px 0 #3B2861' }}
          onPress={onTitle}
        >
          TITLE
        </PressButton>
      </div>
    </div>
  );
}
