import { useState } from 'react';
import { useAnimateIn } from '../../hooks/useAnimateIn';
import { factorColour, formatScore } from '../../utils/format';

export function FactorRow({ factor }) {
  const [open, setOpen] = useState(false);
  const ready = useAnimateIn();

  if (!factor.assessed) {
    return (
      <div className="factor">
        <div className="factor__row">
          <span className="factor__name">{factor.label}</span>
          <span className="small">Not assessed</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`factor ${open ? 'open' : ''}`.trim()}>
      <button
        type="button"
        className="factor__row factor__row--button"
        aria-expanded={open}
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        <span className="factor__name">{factor.label}</span>
        <span className="bar">
          <i
            style={{
              width: ready ? `${factor.score * 100}%` : 0,
              background: factorColour(factor.score),
            }}
          />
        </span>
        <span className="factor__points">
          {formatScore(factor.points)} / {factor.weight}
        </span>
      </button>

      {open && (
        <div className="factor__detail">
          {factor.finding}
          {factor.tip && <div className="tip">💡 {factor.tip}</div>}
        </div>
      )}
    </div>
  );
}
