import { Card } from '../common/Card';
import { BreakdownCard } from './BreakdownCard';
import { ImprovementCard } from './ImprovementCard';
import { VerdictCard } from './VerdictCard';
import { WhyCard } from './WhyCard';

/** The full report for one photo: verdict, reasons, breakdown, improvement plan. */
export function ReportView({ result }) {
  const { report } = result;

  return (
    <>
      <div className="report">
        <div>
          <img className="photo" src={result.url} alt="Your photo" />
        </div>
        <div>
          {report.warning && <div className="notice">{report.warning}</div>}
          <VerdictCard report={report} />
        </div>
      </div>

      <WhyCard report={report} />
      <BreakdownCard factors={report.factors} />
      <ImprovementCard report={report} />

      <Card title="Fairness">
        <p className="small">{report.fairness}</p>
      </Card>
    </>
  );
}
