import { execSync } from 'child_process';
import { logger } from '../utils/logger.js';
import { CodeReviewError } from '../utils/error-handler.js';

/**
 * Get diff between PR head and base branch
 * Uses three-dot notation (...) to compare against merge-base
 */
export function getPRDiff(headSha: string, baseSha: string): string {
  try {
    logger.debug(`Getting PR diff: ${baseSha.slice(0, 7)}...${headSha.slice(0, 7)}`);

    // Use three-dot notation to get diff against merge-base
    const diff = execSync(`git diff ${baseSha}...${headSha}`, {
      encoding: 'utf-8',
      cwd: process.cwd(),
      maxBuffer: 10 * 1024 * 1024, // 10MB buffer
    });

    logger.debug(`Retrieved diff with ${diff.length} characters`);

    return diff;
  } catch (error) {
    throw new CodeReviewError(
      'Failed to get PR diff from git',
      'GIT_DIFF_ERROR',
      error,
    );
  }
}
