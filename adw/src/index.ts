#!/usr/bin/env node

import { loadConfig } from './config.js';
import { getPRDiff } from './git/pr-analyzer.js';
import { parseDiff } from './git/diff-parser.js';
import { filterReactFiles } from './git/file-filter.js';
import { loadRules } from './rules/loader.js';
import { ClaudeClient } from './claude/client.js';
import { buildLinterPrompt } from './claude/prompt-builder.js';
import { parseReviewResponse } from './claude/response-parser.js';
import { GitHubClient } from './github/client.js';
import {
  loadExistingComments,
  filterDuplicates,
} from './github/deduplication.js';
import { publishReview } from './github/comment-publisher.js';
import { logger } from './utils/logger.js';
import { handleError } from './utils/error-handler.js';

/**
 * Main orchestrator for code review agent
 * Coordinates git diff retrieval, rule loading, Claude API calls, and GitHub comments
 */
async function main() {
  try {
    logger.info('🚀 Starting Code Review Agent...');

    // 1. Load and validate configuration
    const config = loadConfig();
    logger.info(
      `Reviewing PR #${config.prNumber}: ${config.headSha.slice(0, 7)} vs ${config.baseRef}`,
    );

    // 2. Get diff between PR head and base branch
    const diffText = getPRDiff(config.headSha, config.baseSha);
    const parsedDiff = parseDiff(diffText);
    logger.info(`Parsed diff with ${parsedDiff.length} file(s) changed`);

    // 3. Filter to only React files in frontend/
    const reactFiles = filterReactFiles(parsedDiff);

    if (reactFiles.length === 0) {
      logger.info('✅ No React files changed in apps/frontend/ - skipping review');
      return;
    }

    logger.info(
      `Found ${reactFiles.length} React file(s) to review: ${reactFiles.map((f) => f.path).join(', ')}`,
    );

    // 4. Load Vercel best practices rules
    const rules = await loadRules();
    logger.info(`Loaded ${rules.length} Vercel best practice rule(s)`);

    // 5. Load existing PR comments for deduplication
    const github = new GitHubClient(config.githubToken);
    const existingComments = await loadExistingComments(github, config);
    logger.info(`Found ${existingComments.length} existing comment(s) on PR`);

    // 6. Build strict linter prompt
    const prompt = buildLinterPrompt(reactFiles, rules);
    logger.debug(`Built prompt with ${prompt.length} characters`);

    // 7. Call Claude in "linter mode" (temperature=0)
    logger.info('Sending code to Claude for review...');
    const claude = new ClaudeClient(config.anthropicApiKey);
    const response = await claude.lintCode(prompt);

    // 8. Parse and validate response
    const review = parseReviewResponse(response);
    logger.info(
      `Claude found ${review.issues.length} potential issue(s)`,
    );

    // 9. Filter out duplicates
    const newIssues = filterDuplicates(review.issues, existingComments);
    logger.info(
      `${newIssues.length} new issue(s) after deduplication`,
    );

    if (newIssues.length === 0) {
      logger.info('✅ No new issues to report - review complete');
      return;
    }

    // 10. Post NEW comments to GitHub
    logger.info('Publishing review comments to GitHub...');
    await publishReview(github, config, {
      ...review,
      issues: newIssues,
    });

    logger.info(
      `✅ Review complete: posted ${newIssues.length} new comment(s)`,
    );
  } catch (error) {
    handleError(error);
    process.exit(1);
  }
}

// Run the main function
main();
