import { ScoreRing } from './ScoreRing';

export function VerdictCard({ report }) {
  return (
    <div className={`verdict ${report.verdict}`}>
      <ScoreRing score={report.score} verdict={report.verdict} />
      <div>
        <span className="tag">VERDICT</span>
        <h2>{report.verdictLabel}</h2>
        <p>{report.summary}</p>
      </div>
    </div>
  );
}
