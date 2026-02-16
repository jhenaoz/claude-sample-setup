import { z } from 'zod';
import type { ReviewResponse } from '../utils/types.js';
import { logger } from '../utils/logger.js';
import { CodeReviewError } from '../utils/error-handler.js';

// Zod schemas for validation
const IssueSchema = z.object({
  file: z.string(),
  line: z.number().positive(),
  severity: z.enum(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']),
  ruleId: z.string(),
  message: z.string(),
  suggestion: z.string(),
});

const SummarySchema = z.object({
  totalIssues: z.number().nonnegative(),
  criticalCount: z.number().nonnegative(),
  highCount: z.number().nonnegative(),
  mediumCount: z.number().nonnegative(),
  overview: z.string(),
});

const ReviewResponseSchema = z.object({
  issues: z.array(IssueSchema),
  summary: SummarySchema,
});

/**
 * Parse and validate Claude's response
 * Expected format: JSON with issues and summary
 */
export function parseReviewResponse(rawResponse: string): ReviewResponse {
  // Remove markdown code fences if present
  let cleaned = rawResponse.trim();

  // Remove ```json and ``` markers
  cleaned = cleaned.replace(/^```json\n?/i, '');
  cleaned = cleaned.replace(/\n?```$/i, '');
  cleaned = cleaned.trim();

  try {
    const parsed = JSON.parse(cleaned);
    const validated = ReviewResponseSchema.parse(parsed);

    logger.debug(
      `Parsed ${validated.issues.length} issue(s) from Claude response`,
    );

    // Validate summary counts match actual issues
    const actualCritical = validated.issues.filter(
      (i) => i.severity === 'CRITICAL',
    ).length;
    const actualHigh = validated.issues.filter(
      (i) => i.severity === 'HIGH',
    ).length;
    const actualMedium = validated.issues.filter(
      (i) => i.severity === 'MEDIUM',
    ).length;

    if (
      validated.summary.criticalCount !== actualCritical ||
      validated.summary.highCount !== actualHigh ||
      validated.summary.mediumCount !== actualMedium ||
      validated.summary.totalIssues !== validated.issues.length
    ) {
      logger.warn('Summary counts do not match actual issues, fixing...');

      validated.summary.totalIssues = validated.issues.length;
      validated.summary.criticalCount = actualCritical;
      validated.summary.highCount = actualHigh;
      validated.summary.mediumCount = actualMedium;
    }

    return validated;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new CodeReviewError(
        `Failed to parse Claude response as JSON: ${error.message}`,
        'CLAUDE_PARSE_ERROR',
        { rawResponse: cleaned, error },
      );
    }

    if (error instanceof z.ZodError) {
      const issues = error.issues
        .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
        .join('\n');

      throw new CodeReviewError(
        `Claude response validation failed:\n${issues}`,
        'CLAUDE_VALIDATION_ERROR',
        { rawResponse: cleaned, error },
      );
    }

    throw error;
  }
}
