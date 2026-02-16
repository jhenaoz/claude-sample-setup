import { describe, it, expect } from 'vitest';
import { parseDiff, getAddedLines } from '../src/git/diff-parser';
import { filterReactFiles } from '../src/git/file-filter';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('diff-parser', () => {
  const sampleDiff = readFileSync(
    join(__dirname, 'fixtures', 'sample-diff.txt'),
    'utf-8',
  );

  it('should parse unified diff format', () => {
    const result = parseDiff(sampleDiff);

    expect(result).toHaveLength(2);
    expect(result[0].path).toBe('apps/frontend/src/App.tsx');
    expect(result[0].changeType).toBe('modified');
    expect(result[0].hunks.length).toBeGreaterThan(0);
  });

  it('should filter only React files from frontend/', () => {
    const diffs = parseDiff(sampleDiff);
    const reactFiles = filterReactFiles(diffs);

    expect(reactFiles).toHaveLength(1);
    expect(reactFiles[0].path).toBe('apps/frontend/src/App.tsx');
  });

  it('should extract added lines with correct line numbers', () => {
    const diffs = parseDiff(sampleDiff);
    const reactFile = filterReactFiles(diffs)[0];
    const addedLines = getAddedLines(reactFile);

    expect(addedLines.size).toBeGreaterThan(0);
    // Check that added lines are present
    const lineNumbers = Array.from(addedLines.keys());
    expect(lineNumbers.every((n) => n > 0)).toBe(true);
  });

  it('should handle empty diff', () => {
    const result = parseDiff('');
    expect(result).toEqual([]);
  });
});
