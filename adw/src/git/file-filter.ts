import type { FileDiff } from '../utils/types.js';
import { logger } from '../utils/logger.js';

const REACT_EXTENSIONS = ['.tsx', '.jsx'];
const FRONTEND_PATH_PREFIX = 'apps/frontend/';

/**
 * Filter diffs to only include React files in the frontend directory
 * Excludes deleted files and non-React files
 */
export function filterReactFiles(diffs: FileDiff[]): FileDiff[] {
  const reactFiles = diffs.filter((diff) => {
    // Skip deleted files - no need to review them
    if (diff.changeType === 'deleted') {
      return false;
    }

    // Check if file is in frontend directory
    if (!diff.path.startsWith(FRONTEND_PATH_PREFIX)) {
      return false;
    }

    // Check if file has React extension
    const hasReactExtension = REACT_EXTENSIONS.some((ext) =>
      diff.path.endsWith(ext),
    );

    return hasReactExtension;
  });

  if (reactFiles.length > 0) {
    logger.debug(
      `Filtered to ${reactFiles.length} React file(s): ${reactFiles.map((f) => f.path).join(', ')}`,
    );
  }

  return reactFiles;
}

/**
 * Check if a diff contains only added lines (new file or pure additions)
 * Useful for determining review strategy
 */
export function hasOnlyAddedLines(diff: FileDiff): boolean {
  return diff.hunks.every((hunk) =>
    hunk.lines.every(
      (line) => !line.startsWith('-') || line.startsWith('---'),
    ),
  );
}
