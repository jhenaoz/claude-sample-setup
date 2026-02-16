import { logger } from './logger.js';

export function handleError(error: unknown): void {
  if (error instanceof Error) {
    logger.error('Fatal error occurred', {
      name: error.name,
      message: error.message,
      stack: error.stack,
    });
  } else {
    logger.error('Unknown error occurred', { error });
  }
}

export class CodeReviewError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = 'CodeReviewError';
  }
}
