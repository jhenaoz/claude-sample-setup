import type { FileDiff, Rule } from '../utils/types.js';

/**
 * Build a strict linter prompt for Claude
 * Includes deterministic instructions, rules, and code diff
 */
export function buildLinterPrompt(files: FileDiff[], rules: Rule[]): string {
  const rulesByCategory = groupRulesByCategory(rules);

  return `You are a DETERMINISTIC React code linter.

# CRITICAL RULES FOR DETERMINISM
1. ONLY flag violations of the provided rules - nothing else
2. Same code MUST produce same output every time
3. Do NOT suggest improvements beyond the provided rules
4. Do NOT consider context outside the provided rules
5. Do NOT be creative or offer alternative approaches

# VERCEL BEST PRACTICES TO ENFORCE
${formatRulesByCategory(rulesByCategory)}

# CODE TO LINT (Pull Request Diff)
${formatPRDiff(files)}

# RESPONSE FORMAT (JSON ONLY)
{
  "issues": [
    {
      "file": "apps/frontend/src/Example.tsx",
      "line": 42,
      "severity": "HIGH",
      "ruleId": "async-defer-await",
      "message": "Brief violation description",
      "suggestion": "Specific fix based on rule's correct example"
    }
  ],
  "summary": {
    "totalIssues": 3,
    "criticalCount": 0,
    "highCount": 2,
    "mediumCount": 1,
    "overview": "Summary by category"
  }
}

# CONSTRAINTS
- ONLY lint changed lines (marked with +)
- Use NEW file line numbers (right side of diff)
- If no violations, return empty issues array
- Be precise: cite rule ID and specific violation

Respond with pure JSON, no markdown code fences.`;
}

/**
 * Group rules by category for better organization in prompt
 */
function groupRulesByCategory(rules: Rule[]): Map<string, Rule[]> {
  const grouped = new Map<string, Rule[]>();

  for (const rule of rules) {
    if (!grouped.has(rule.category)) {
      grouped.set(rule.category, []);
    }
    grouped.get(rule.category)!.push(rule);
  }

  return grouped;
}

/**
 * Format rules by category with examples
 */
function formatRulesByCategory(
  rulesByCategory: Map<string, Rule[]>,
): string {
  const sections: string[] = [];

  for (const [category, rules] of rulesByCategory) {
    // Group by severity within category
    const critical = rules.filter((r) => r.severity === 'CRITICAL');
    const high = rules.filter((r) => r.severity === 'HIGH');
    const medium = rules.filter((r) => r.severity === 'MEDIUM');
    const low = rules.filter((r) => r.severity === 'LOW');

    const categorySection = [
      `## ${category.toUpperCase()} Rules`,
      '',
      ...formatRuleGroup('CRITICAL', critical),
      ...formatRuleGroup('HIGH', high),
      ...formatRuleGroup('MEDIUM', medium),
      ...formatRuleGroup('LOW', low),
    ].join('\n');

    sections.push(categorySection);
  }

  return sections.join('\n\n');
}

/**
 * Format a group of rules with same severity
 */
function formatRuleGroup(severity: string, rules: Rule[]): string[] {
  if (rules.length === 0) return [];

  const lines: string[] = [`### ${severity} Priority`];

  for (const rule of rules) {
    lines.push('');
    lines.push(`**${rule.id}**: ${rule.title}`);
    lines.push(`*Impact*: ${rule.impact}`);

    if (rule.incorrectExample) {
      lines.push('');
      lines.push('*Incorrect Pattern:*');
      lines.push('```tsx');
      lines.push(rule.incorrectExample);
      lines.push('```');
    }

    if (rule.correctExample) {
      lines.push('');
      lines.push('*Correct Pattern:*');
      lines.push('```tsx');
      lines.push(rule.correctExample);
      lines.push('```');
    }

    lines.push('');
    lines.push('---');
  }

  return lines;
}

/**
 * Format PR diff for inclusion in prompt
 */
function formatPRDiff(files: FileDiff[]): string {
  const sections: string[] = [];

  for (const file of files) {
    const fileSection = [
      `## File: ${file.path}`,
      '',
      '```diff',
      ...formatHunks(file),
      '```',
    ].join('\n');

    sections.push(fileSection);
  }

  return sections.join('\n\n---\n\n');
}

/**
 * Format hunks from a file diff
 */
function formatHunks(file: FileDiff): string[] {
  const lines: string[] = [];

  for (const hunk of file.hunks) {
    lines.push(
      `@@ -${hunk.oldStart},${hunk.oldLines} +${hunk.newStart},${hunk.newLines} @@`,
    );
    lines.push(...hunk.lines);
  }

  return lines;
}
