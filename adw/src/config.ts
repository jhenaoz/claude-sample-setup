import { z } from 'zod';
import dotenv from 'dotenv';
import { CodeReviewError } from './utils/error-handler.js';

// Load environment variables from .env file
dotenv.config();

const ConfigSchema = z.object({
  anthropicApiKey: z
    .string()
    .min(1, 'ANTHROPIC_API_KEY is required')
    .startsWith('sk-ant-', 'ANTHROPIC_API_KEY must start with sk-ant-'),
  githubToken: z.string().min(1, 'GITHUB_TOKEN is required'),
  prNumber: z.coerce.number().positive('PR_NUMBER must be a positive number'),
  headSha: z.string().min(1, 'HEAD_SHA is required'),
  baseSha: z.string().min(1, 'BASE_SHA is required'),
  baseRef: z.string().min(1, 'BASE_REF is required'),
  repoOwner: z.string().min(1, 'REPO_OWNER is required'),
  repoName: z.string().min(1, 'REPO_NAME is required'),
});

export type Config = z.infer<typeof ConfigSchema>;

export function loadConfig(): Config {
  try {
    const config = ConfigSchema.parse({
      anthropicApiKey: process.env.ANTHROPIC_API_KEY,
      githubToken: process.env.GITHUB_TOKEN,
      prNumber: process.env.PR_NUMBER,
      headSha: process.env.HEAD_SHA,
      baseSha: process.env.BASE_SHA,
      baseRef: process.env.BASE_REF,
      repoOwner: process.env.REPO_OWNER,
      repoName: process.env.REPO_NAME,
    });

    return config;
  } catch (error) {
    if (error instanceof z.ZodError) {
      const issues = error.issues
        .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
        .join('\n');

      throw new CodeReviewError(
        `Configuration validation failed:\n${issues}`,
        'CONFIG_VALIDATION_ERROR',
        error,
      );
    }

    throw error;
  }
}
