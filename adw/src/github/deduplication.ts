import crypto from 'crypto';
import type { GitHubClient } from './client.js';
import type { Config } from '../config.js';
import type { Issue, ExistingComment } from '../utils/types.js';
import { logger } from '../utils/logger.js';

/**
 * Load existing review comments from the PR
 * Filters to only our bot's comments and extracts ruleId
 */
export async function loadExistingComments(
  github: GitHubClient,
  config: Config,
): Promise<ExistingComment[]> {
  const comments = await github.listReviewComments({
    owner: config.repoOwner,
    repo: config.repoName,
    prNumber: config.prNumber,
  });

  // Parse our bot's comments to extract hashes
  const existingComments: ExistingComment[] = comments
    .filter((c) => c.user?.login === 'github-actions[bot]')
    .map((c) => {
      // Extract ruleId from comment body (format: `rule-id`)
      // The inline comment format includes the ruleId in backticks
      const ruleMatch = c.body.match(/`([a-z-]+)`/);
      const ruleId = ruleMatch?.[1] || 'unknown';

      return {
        id: c.id,
        path: c.path,
        line: c.line || c.original_line || 0,
        body: c.body,
        hash: computeIssueHash(c.path, c.line || c.original_line || 0, ruleId),
      };
    });

  logger.debug(
    `Found ${existingComments.length} existing comment(s) from bot`,
  );

  return existingComments;
}

/**
 * Filter out issues that already have comments
 * Uses hash-based matching: md5(file:line:ruleId)
 */
export function filterDuplicates(
  newIssues: Issue[],
  existingComments: ExistingComment[],
): Issue[] {
  const existingHashes = new Set(existingComments.map((c) => c.hash));

  const filteredIssues = newIssues.filter((issue) => {
    const hash = computeIssueHash(issue.file, issue.line, issue.ruleId);
    const isDuplicate = existingHashes.has(hash);

    if (isDuplicate) {
      logger.debug(
        `Skipping duplicate issue: ${issue.file}:${issue.line} (${issue.ruleId})`,
      );
    }

    return !isDuplicate;
  });

  logger.info(
    `Filtered ${newIssues.length - filteredIssues.length} duplicate issue(s), ${filteredIssues.length} new`,
  );

  return filteredIssues;
}

/**
 * Compute a unique hash for an issue
 * Hash = md5(file:line:ruleId)
 */
export function computeIssueHash(
  file: string,
  line: number,
  ruleId: string,
): string {
  const input = `${file}:${line}:${ruleId}`;
  return crypto.createHash('md5').update(input).digest('hex');
}
