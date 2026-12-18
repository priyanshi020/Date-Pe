import { useAnimateIn } from '../../hooks/useAnimateIn';
import { formatScore, verdictColour } from '../../utils/format';

const SIZE = 120;
const STROKE = 10;
const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function ScoreRing({ score, verdict }) {
  const ready = useAnimateIn();
  // The arc starts empty and fills up to score/10 once the ring is on screen.
  const offset = ready ? CIRCUMFERENCE * (1 - score / 10) : CIRCUMFERENCE;

  return (
    <div className="ring">
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke="#fff"
          strokeWidth={STROKE}
          opacity=".7"
        />
        <circle
          className="ring__arc"
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke={verdictColour(verdict)}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="ring__num" role="img" aria-label={`Score ${formatScore(score)} out of 10`}>
        {formatScore(score)}
        <small>/ 10</small>
      </div>
    </div>
  );
}
