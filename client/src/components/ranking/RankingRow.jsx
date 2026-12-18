import { formatScore, verdictColour } from '../../utils/format';

export function RankingRow({ position, result, description, onOpen }) {
  const { report } = result;

  return (
    <button type="button" className="rank" onClick={onOpen}>
      <span className="rank__pos">{position}</span>
      <img src={result.url} alt={`Photo ranked ${position}`} />
      <div className="rank__text">
        <b>{report.verdictLabel}</b>
        <p>{description}</p>
      </div>
      <span className="rank__score" style={{ color: verdictColour(report.verdict) }}>
        {formatScore(report.score)}/10
      </span>
    </button>
  );
}
