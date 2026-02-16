import type { GitHubClient } from './client.js';
import type { Config } from '../config.js';
import type { ReviewResponse, Issue } from '../utils/types.js';
import { logger } from '../utils/logger.js';

/**
 * Publish review comments to GitHub
 * Posts inline comments for each issue and a summary comment
 */
export async function publishReview(
  github: GitHubClient,
  config: Config,
  review: ReviewResponse,
): Promise<void> {
  logger.info(`Publishing ${review.issues.length} issue(s) to PR`);

  // 1. Post inline comments (one per issue)
  for (const issue of review.issues) {
    const body = formatInlineComment(issue);

    await github.createReviewComment({
      owner: config.repoOwner,
      repo: config.repoName,
      prNumber: config.prNumber,
      commitId: config.headSha,
      path: issue.file,
      line: issue.line,
      body,
    });
  }

  // 2. Post summary comment
  if (review.issues.length > 0 || review.summary.totalIssues > 0) {
    const summaryBody = formatSummaryComment(review);

    await github.createIssueComment({
      owner: config.repoOwner,
      repo: config.repoName,
      prNumber: config.prNumber,
      body: summaryBody,
    });
  }

  logger.info('Review publication complete');
}

/**
 * Format an inline comment for a specific issue
 * Includes severity, rule ID, message, and suggestion
 */
function formatInlineComment(issue: Issue): string {
  const severityEmoji: Record<string, string> = {
    CRITICAL: '🔴',
    HIGH: '🟠',
    MEDIUM: '🟡',
    LOW: '🔵',
  };

  const emoji = severityEmoji[issue.severity] || '⚪';

  return `${emoji} **${issue.severity}** \`${issue.ruleId}\`

${issue.message}

**Suggestion:**
${issue.suggestion}

---
*Reviewed by [Claude Code Review Agent](https://github.com/vercel-labs/agent-skills)*`;
}

/**
 * Format a summary comment for the entire review
 * Includes statistics and grouped issues by file
 */
function formatSummaryComment(review: ReviewResponse): string {
  const { summary } = review;

  let summaryText = `## 🤖 Code Review Summary

**Total Issues:** ${summary.totalIssues}`;

  if (summary.criticalCount > 0 || summary.highCount > 0 || summary.mediumCount > 0) {
    summaryText += `
- 🔴 Critical: ${summary.criticalCount}
- 🟠 High: ${summary.highCount}
- 🟡 Medium: ${summary.mediumCount}`;
  }

  summaryText += `

### Overview
${summary.overview}`;

  if (review.issues.length > 0) {
    summaryText += `

### Issues by File

${formatIssuesByFile(review.issues)}`;
  } else {
    summaryText += `

✅ No new issues found in this review!`;
  }

  summaryText += `

---
*Automated review powered by Claude Sonnet 4.5*
*Rules based on [Vercel React Best Practices](https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices)*`;

  return summaryText;
}

/**
 * Group and format issues by file
 */
function formatIssuesByFile(issues: Issue[]): string {
  const byFile: Record<string, Issue[]> = {};

  for (const issue of issues) {
    if (!byFile[issue.file]) {
      byFile[issue.file] = [];
    }
    byFile[issue.file].push(issue);
  }

  const sections: string[] = [];

  for (const [file, fileIssues] of Object.entries(byFile)) {
    const issuesList = fileIssues
      .map((i) => {
        const emoji = { CRITICAL: '🔴', HIGH: '🟠', MEDIUM: '🟡', LOW: '🔵' }[i.severity] || '⚪';
        return `- Line ${i.line}: ${emoji} **${i.severity}** - \`${i.ruleId}\``;
      })
      .join('\n');

    sections.push(`**\`${file}\`**\n${issuesList}`);
  }

  return sections.join('\n\n');
}
