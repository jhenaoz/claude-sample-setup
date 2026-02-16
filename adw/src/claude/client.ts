import Anthropic from '@anthropic-ai/sdk';
import { RateLimiter } from './rate-limiter.js';
import { logger } from '../utils/logger.js';
import { CodeReviewError } from '../utils/error-handler.js';

const LINTER_SYSTEM_PROMPT = `You are a deterministic code linter, not a creative code reviewer.
Your ONLY job is to detect violations of the provided rules.
Do NOT suggest improvements beyond the provided rules.
Do NOT be creative or offer alternative approaches.
Same code input MUST always produce same output.`;

/**
 * Claude API client configured for deterministic linting
 * Uses temperature=0 and strict system prompt for consistency
 */
export class ClaudeClient {
  private client: Anthropic;
  private rateLimiter: RateLimiter;

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
    this.rateLimiter = new RateLimiter({
      maxRequestsPerMinute: 50,
      maxTokensPerMinute: 40000,
    });
  }

  /**
   * Run code linting with Claude
   * Returns raw text response (JSON string)
   */
  async lintCode(prompt: string): Promise<string> {
    await this.rateLimiter.waitIfNeeded();

    try {
      logger.debug('Sending request to Claude API...');

      const response = await this.client.messages.create({
        model: 'claude-sonnet-4-5-20250929',
        max_tokens: 8192,
        temperature: 0, // CRITICAL: Deterministic behavior
        system: LINTER_SYSTEM_PROMPT,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      const content = response.content[0];

      if (content.type !== 'text') {
        throw new CodeReviewError(
          'Unexpected response type from Claude',
          'CLAUDE_INVALID_RESPONSE',
        );
      }

      // Record usage for rate limiting
      const totalTokens =
        response.usage.input_tokens + response.usage.output_tokens;
      this.rateLimiter.recordRequest(totalTokens);

      logger.info(
        `Claude API usage: ${response.usage.input_tokens} in, ${response.usage.output_tokens} out (${totalTokens} total)`,
      );

      return content.text;
    } catch (error) {
      if (error instanceof Anthropic.APIError) {
        throw new CodeReviewError(
          `Claude API error: ${error.status} - ${error.message}`,
          'CLAUDE_API_ERROR',
          error,
        );
      }

      throw error;
    }
  }
}
