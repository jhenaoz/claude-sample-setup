import type { FileDiff, DiffHunk } from '../utils/types.js';
import { logger } from '../utils/logger.js';

/**
 * Parse unified diff format output from git diff
 * Extracts file paths, change types, and hunks with line numbers
 */
export function parseDiff(diffText: string): FileDiff[] {
  if (!diffText.trim()) {
    logger.debug('Empty diff text provided');
    return [];
  }

  const files: FileDiff[] = [];

  // Split by file boundaries (diff --git lines)
  const fileSections = diffText.split(/(?=diff --git)/g);

  for (const section of fileSections) {
    if (!section.trim()) continue;

    // Extract file path: diff --git a/path/to/file b/path/to/file
    const fileMatch = section.match(/diff --git a\/(.*?) b\/(.*?)(?:\n|$)/);
    if (!fileMatch) continue;

    const path = fileMatch[2];

    // Determine change type
    let changeType: FileDiff['changeType'] = 'modified';
    if (section.includes('new file mode')) {
      changeType = 'added';
    } else if (section.includes('deleted file mode')) {
      changeType = 'deleted';
    }

    // Parse hunks from this file section
    const hunks = parseHunks(section);

    if (hunks.length > 0 || changeType === 'added') {
      files.push({ path, changeType, hunks });
    }
  }

  logger.debug(`Parsed ${files.length} file(s) from diff`);

  return files;
}

/**
 * Parse hunks from a single file's diff section
 * Each hunk represents a continuous block of changes
 */
function parseHunks(section: string): DiffHunk[] {
  const hunks: DiffHunk[] = [];
  const lines = section.split('\n');

  let currentHunk: DiffHunk | null = null;

  for (const line of lines) {
    // Hunk header: @@ -oldStart,oldLines +newStart,newLines @@
    const hunkMatch = line.match(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/);

    if (hunkMatch) {
      // Save previous hunk if exists
      if (currentHunk) {
        hunks.push(currentHunk);
      }

      // Start new hunk
      currentHunk = {
        oldStart: parseInt(hunkMatch[1], 10),
        oldLines: parseInt(hunkMatch[2] || '1', 10),
        newStart: parseInt(hunkMatch[3], 10),
        newLines: parseInt(hunkMatch[4] || '1', 10),
        lines: [],
      };
    } else if (currentHunk) {
      // Only capture lines that are part of the diff (start with +, -, or space)
      if (line.startsWith('+') || line.startsWith('-') || line.startsWith(' ')) {
        currentHunk.lines.push(line);
      }
    }
  }

  // Save final hunk
  if (currentHunk) {
    hunks.push(currentHunk);
  }

  return hunks;
}

/**
 * Extract added lines from a diff with their new line numbers
 * Used to know which lines to comment on
 */
export function getAddedLines(diff: FileDiff): Map<number, string> {
  const addedLines = new Map<number, string>();

  for (const hunk of diff.hunks) {
    let newLineNumber = hunk.newStart;

    for (const line of hunk.lines) {
      if (line.startsWith('+') && !line.startsWith('+++')) {
        // Added line (exclude +++ file marker)
        const content = line.slice(1); // Remove + prefix
        addedLines.set(newLineNumber, content);
      }

      // Increment line counter for added or context lines (not removed)
      if (!line.startsWith('-')) {
        newLineNumber++;
      }
    }
  }

  return addedLines;
}
