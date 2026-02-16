import { Octokit } from '@octokit/rest';
import { logger } from '../utils/logger.js';
import { CodeReviewError } from '../utils/error-handler.js';

/**
 * GitHub API client wrapper using Octokit
 * Handles PR comments and review comments
 */
export class GitHubClient {
  private octokit: Octokit;

  constructor(token: string) {
    this.octokit = new Octokit({ auth: token });
  }

  /**
   * List all review comments on a PR
   * Used for deduplication
   */
  async listReviewComments(params: {
    owner: string;
    repo: string;
    prNumber: number;
  }) {
    try {
      const { data } = await this.octokit.pulls.listReviewComments({
        owner: params.owner,
        repo: params.repo,
        pull_number: params.prNumber,
      });

      logger.debug(`Retrieved ${data.length} review comment(s) from PR`);

      return data;
    } catch (error: any) {
      throw new CodeReviewError(
        `Failed to list review comments: ${error.message}`,
        'GITHUB_LIST_COMMENTS_ERROR',
        error,
      );
    }
  }

  /**
   * Create a review comment on a specific line in a PR
   * These are inline comments that appear in the diff view
   */
  async createReviewComment(params: {
    owner: string;
    repo: string;
    prNumber: number;
    commitId: string;
    path: string;
    line: number;
    body: string;
  }): Promise<void> {
    try {
      await this.octokit.pulls.createReviewComment({
        owner: params.owner,
        repo: params.repo,
        pull_number: params.prNumber,
        commit_id: params.commitId,
        path: params.path,
        line: params.line,
        body: params.body,
      });

      logger.debug(`Posted review comment on ${params.path}:${params.line}`);
    } catch (error: any) {
      // Handle errors gracefully (e.g., line no longer in diff)
      logger.warn(
        `Failed to post comment on ${params.path}:${params.line}: ${error.message}`,
      );
    }
  }

  /**
   * Create a general issue comment on the PR
   * Used for summary comments
   */
  async createIssueComment(params: {
    owner: string;
    repo: string;
    prNumber: number;
    body: string;
  }): Promise<void> {
    try {
      await this.octokit.issues.createComment({
        owner: params.owner,
        repo: params.repo,
        issue_number: params.prNumber,
        body: params.body,
      });

      logger.debug('Posted summary issue comment');
    } catch (error: any) {
      throw new CodeReviewError(
        `Failed to create issue comment: ${error.message}`,
        'GITHUB_CREATE_COMMENT_ERROR',
        error,
      );
    }
  }
}
