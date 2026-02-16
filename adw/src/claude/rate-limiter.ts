import { logger } from '../utils/logger.js';

export interface RateLimiterConfig {
  maxRequestsPerMinute: number;
  maxTokensPerMinute: number;
}

interface TokenUsage {
  timestamp: number;
  tokens: number;
}

/**
 * Simple rate limiter to prevent hitting API limits
 * Tracks requests and token usage within a 1-minute sliding window
 */
export class RateLimiter {
  private requestTimestamps: number[] = [];
  private tokenUsage: TokenUsage[] = [];

  constructor(private config: RateLimiterConfig) {}

  /**
   * Wait if needed to respect rate limits
   * Call this before making an API request
   */
  async waitIfNeeded(): Promise<void> {
    const now = Date.now();
    const oneMinuteAgo = now - 60000;

    // Clean old entries
    this.requestTimestamps = this.requestTimestamps.filter(
      (t) => t > oneMinuteAgo,
    );
    this.tokenUsage = this.tokenUsage.filter((u) => u.timestamp > oneMinuteAgo);

    // Check rate limits
    const recentRequests = this.requestTimestamps.length;
    const recentTokens = this.tokenUsage.reduce(
      (sum, u) => sum + u.tokens,
      0,
    );

    let waitTime = 0;

    if (recentRequests >= this.config.maxRequestsPerMinute) {
      const oldestRequest = Math.min(...this.requestTimestamps);
      waitTime = Math.max(waitTime, oldestRequest + 60000 - now);
    }

    if (recentTokens >= this.config.maxTokensPerMinute) {
      const oldestUsage = this.tokenUsage[0].timestamp;
      waitTime = Math.max(waitTime, oldestUsage + 60000 - now);
    }

    if (waitTime > 0) {
      logger.warn(
        `Rate limit approaching, waiting ${Math.ceil(waitTime / 1000)}s`,
      );
      await this.sleep(waitTime);
    }
  }

  /**
   * Record a request after it completes
   * Call this after making an API request
   */
  recordRequest(tokens: number): void {
    const now = Date.now();
    this.requestTimestamps.push(now);
    this.tokenUsage.push({ timestamp: now, tokens });

    logger.debug(`Recorded API request: ${tokens} tokens`);
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
