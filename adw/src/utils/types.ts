/**
 * Shared TypeScript types used across the codebase
 */

export interface FileDiff {
  path: string;
  changeType: 'added' | 'modified' | 'deleted';
  hunks: DiffHunk[];
}

export interface DiffHunk {
  oldStart: number;
  oldLines: number;
  newStart: number;
  newLines: number;
  lines: string[]; // Lines with +/-/ prefixes (added/removed/context)
}

export interface Rule {
  id: string;
  title: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  category: string;
  impact: string;
  tags: string[];
  description: string;
  incorrectExample: string | null;
  correctExample: string | null;
  relatedRules: string[];
}

export interface Issue {
  file: string;
  line: number;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  ruleId: string;
  message: string;
  suggestion: string;
}

export interface ReviewSummary {
  totalIssues: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  overview: string;
}

export interface ReviewResponse {
  issues: Issue[];
  summary: ReviewSummary;
}

export interface ExistingComment {
  id: number;
  path: string;
  line: number;
  body: string;
  hash: string; // md5(file:line:ruleId)
}
