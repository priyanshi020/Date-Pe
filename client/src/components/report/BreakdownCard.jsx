import { Card } from '../common/Card';
import { FactorRow } from './FactorRow';

export function BreakdownCard({ factors }) {
  return (
    <Card title="Score breakdown">
      <p className="small card__hint">
        Tap a row for details. Points are out of each factor&apos;s weight (total 100 = 10/10).
      </p>
      {factors.map((factor) => (
        <FactorRow key={factor.key} factor={factor} />
      ))}
    </Card>
  );
}
