import { formatScore } from './format';

const bullets = (items, fallback) =>
  items.length ? items.map((item) => `- ${item}`).join('\n') : `- ${fallback}`;

function factorRows(factors) {
  return factors
    .map((factor) => {
      const points = factor.assessed ? `${formatScore(factor.points)}/${factor.weight}` : 'n/a';
      return `| ${factor.label} | ${points} | ${factor.finding.replace(/\|/g, '/')} |`;
    })
    .join('\n');
}

function improvementSection(report) {
  const projection =
    report.projected && report.projected > report.score
      ? ` (${formatScore(report.score)} → ~${formatScore(report.projected)}/10)`
      : '';
  const steps = report.steps.length
    ? report.steps
        .map(
          (step) => `${step.order}. **${step.area}** (+${formatScore(step.gain)}): ${step.action}`,
        )
        .join('\n')
    : '- Keep this photo.';
  return `### How to improve${projection}\n${steps}`;
}

function photoSection(result, number) {
  const { report } = result;
  const title = number ? `Photo ${number}: ${result.name}` : result.name;

  return [
    `## ${title}`,
    `**Verdict:** ${report.verdictLabel}\n**Likeability rating:** ${formatScore(report.score)}/10`,
    report.summary,
    `### Why this score\n${bullets(report.why, 'n/a')}`,
    `**Strengths**\n${bullets(report.strengths, 'none standout')}`,
    `**Weaknesses**\n${bullets(report.weaknesses, 'none major')}`,
    `### Breakdown\n| Factor | Points | Finding |\n|---|---|---|\n${factorRows(report.factors)}`,
    improvementSection(report),
  ].join('\n\n');
}

/**
 * Build the downloadable Markdown report.
 * @param results photos in the order they should appear (already ranked for 2-3 photos)
 */
export function buildMarkdownReport(results) {
  const isRanking = results.length > 1;
  const parts = ['# DatePe Profile Photo Report'];

  if (isRanking) {
    const order = results
      .map((r, i) => `${i + 1}. ${r.name} (${formatScore(r.report.score)}/10)`)
      .join('\n');
    parts.push(`## Likeability order\n${order}`);
  }

  parts.push(
    results.map((r, i) => photoSection(r, isRanking ? i + 1 : 0)).join('\n\n---\n\n'),
    `*Rates photo quality only, not a person's looks. ${results[0].report.fairness}*`,
  );

  return `${parts.join('\n\n')}\n`;
}
