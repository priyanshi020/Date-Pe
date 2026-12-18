import { buildLeadAdvice, describeRankedPhoto } from '../../utils/ranking';
import { Card } from '../common/Card';
import { RankingRow } from './RankingRow';

/** Bonus feature: several photos, ordered by likeability, with a reason for each. */
export function RankingView({ ranked, onOpen }) {
  return (
    <>
      <Card title="Your photos, most likeable first">
        <p className="small card__hint">
          Each photo was rated on its own. Tap one for the full report.
        </p>
        {ranked.map((result, index) => (
          <RankingRow
            key={result.id}
            position={index + 1}
            result={result}
            description={describeRankedPhoto(result, index, ranked)}
            onOpen={() => onOpen(result.id)}
          />
        ))}
      </Card>

      <Card title="Which one to lead with">
        <p>{buildLeadAdvice(ranked)}</p>
      </Card>
    </>
  );
}
