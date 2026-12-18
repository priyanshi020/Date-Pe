import { useMemo, useState } from 'react';
import { downloadTextFile } from '../../utils/download';
import { rankResults } from '../../utils/ranking';
import { buildMarkdownReport } from '../../utils/reportMarkdown';
import { Button } from '../common/Button';
import { RankingView } from '../ranking/RankingView';
import { ReportView } from '../report/ReportView';

/**
 * One photo  -> its report.
 * Many photos -> the ranking, and tapping a row opens that photo's report.
 */
export function ResultsView({ results, onReset }) {
  const [openId, setOpenId] = useState(null);
  const ranked = useMemo(() => rankResults(results), [results]);

  const isRanking = results.length > 1;
  const opened = isRanking ? results.find((result) => result.id === openId) : results[0];

  const handleDownload = () => {
    const toExport = opened ? [opened] : ranked;
    downloadTextFile('datepe-photo-report.md', buildMarkdownReport(toExport));
  };

  return (
    <section>
      {isRanking && opened && (
        <button type="button" className="back" onClick={() => setOpenId(null)}>
          ← Back to ranking
        </button>
      )}

      {opened ? <ReportView result={opened} /> : <RankingView ranked={ranked} onOpen={setOpenId} />}

      <div className="actions">
        <Button variant="ghost" onClick={handleDownload}>
          Download report
        </Button>
        <Button variant="ghost" onClick={onReset}>
          {isRanking ? 'Start over' : 'Analyze another photo'}
        </Button>
      </div>
    </section>
  );
}
