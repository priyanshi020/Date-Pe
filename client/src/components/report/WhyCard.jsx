import { formatScore } from '../../utils/format';
import { Card } from '../common/Card';

function BulletList({ title, items, empty, tone }) {
  return (
    <div className={tone}>
      <h4>{title}</h4>
      <ul className="list">
        {items.length ? items.map((item) => <li key={item}>{item}</li>) : <li>{empty}</li>}
      </ul>
    </div>
  );
}

export function WhyCard({ report }) {
  return (
    <Card title={`Why ${formatScore(report.score)}/10?`}>
      {report.why.map((line) => (
        <p className="why__line" key={line}>
          {line}
        </p>
      ))}

      <div className="two">
        <BulletList
          tone="pos"
          title="What works"
          items={report.strengths}
          empty="No standout strengths yet."
        />
        <BulletList
          tone="neg"
          title="What holds it back"
          items={report.weaknesses}
          empty="Nothing major."
        />
      </div>

      {report.cappedBy && (
        <div className="cap">
          <b>Rule applied:</b> {report.cappedBy}
        </div>
      )}
    </Card>
  );
}
