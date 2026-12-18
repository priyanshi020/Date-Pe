import { formatScore } from '../../utils/format';
import { Card } from '../common/Card';

export function ImprovementCard({ report }) {
  const { score, projected, steps } = report;
  const showProjection = projected != null && projected > score;

  return (
    <Card title="How to improve it">
      {showProjection && (
        <>
          <div className="proj">
            <span>{formatScore(score)}/10</span>
            <span className="proj__arrow">→</span>
            <span className="proj__target">~{formatScore(projected)}/10</span>
          </div>
          <p className="small proj__hint">Estimated score if you make these changes.</p>
        </>
      )}

      {steps.length ? (
        steps.map((step) => (
          <div className="step" key={step.order}>
            <span className="step__num">{step.order}</span>
            <div>
              <b>{step.area}</b>
              {step.action}
            </div>
            <span className="step__gain">+{formatScore(step.gain)}</span>
          </div>
        ))
      ) : (
        <p className="small">Nothing major to fix. Keep this one.</p>
      )}
    </Card>
  );
}
