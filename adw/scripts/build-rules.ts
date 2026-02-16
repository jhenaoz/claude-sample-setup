import fs from 'fs/promises';
import path from 'path';
import { glob } from 'glob';
import matter from 'gray-matter';
import type { Rule } from '../src/utils/types.js';

interface RuleFrontmatter {
  id: string;
  title: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  category: string;
  impact: string;
  tags: string;
}

async function buildRules() {
  console.log('Building rules database...');

  // Read from .claude/rules/ (shared with team)
  const rulesDir = path.join(process.cwd(), '..', '.claude', 'rules');
  const outputPath = path.join(process.cwd(), '..', '.claude', 'rules.json');

  // Find all rule markdown files
  const ruleFiles = await glob('**/*.md', {
    cwd: rulesDir,
    ignore: ['README.md', '_*.md'],
  });

  console.log(`Found ${ruleFiles.length} rule file(s)`);

  const rules: Rule[] = [];

  for (const file of ruleFiles) {
    const fullPath = path.join(rulesDir, file);
    const content = await fs.readFile(fullPath, 'utf-8');

    // Parse frontmatter and markdown content
    const { data, content: markdown } = matter(content);
    const frontmatter = data as RuleFrontmatter;

    // Extract code examples from markdown sections
    const incorrectMatch = markdown.match(
      /# Incorrect Example\s*```[\w]*\n([\s\S]*?)```/,
    );
    const correctMatch = markdown.match(
      /# Correct Example\s*```[\w]*\n([\s\S]*?)```/,
    );
    const descriptionMatch = markdown.match(
      /# Description\s+([\s\S]*?)(?=\n#|$)/,
    );
    const relatedMatch = markdown.match(/# Related Rules\s+([\s\S]*?)(?=\n#|$)/);

    const rule: Rule = {
      id: frontmatter.id,
      title: frontmatter.title,
      severity: frontmatter.severity,
      category: frontmatter.category,
      impact: frontmatter.impact,
      tags: frontmatter.tags?.split(',').map((t) => t.trim()) || [],
      description: descriptionMatch?.[1].trim() || '',
      incorrectExample: incorrectMatch?.[1].trim() || null,
      correctExample: correctMatch?.[1].trim() || null,
      relatedRules:
        relatedMatch?.[1]
          .split('\n')
          .filter((line) => line.trim().startsWith('-'))
          .map((line) => line.replace(/^-\s*/, '').trim()) || [],
    };

    rules.push(rule);
  }

  // Sort by severity (CRITICAL > HIGH > MEDIUM > LOW)
  const severityOrder: Record<string, number> = {
    CRITICAL: 0,
    HIGH: 1,
    MEDIUM: 2,
    LOW: 3,
  };

  rules.sort(
    (a, b) => severityOrder[a.severity] - severityOrder[b.severity],
  );

  // Write compiled rules to JSON
  await fs.writeFile(outputPath, JSON.stringify(rules, null, 2));

  console.log(`✅ Built ${rules.length} rules to ${outputPath}`);
  console.log(
    `   Categories: ${[...new Set(rules.map((r) => r.category))].join(', ')}`,
  );
  console.log(
    `   Severities: CRITICAL=${rules.filter((r) => r.severity === 'CRITICAL').length}, ` +
      `HIGH=${rules.filter((r) => r.severity === 'HIGH').length}, ` +
      `MEDIUM=${rules.filter((r) => r.severity === 'MEDIUM').length}, ` +
      `LOW=${rules.filter((r) => r.severity === 'LOW').length}`,
  );
}

buildRules().catch((error) => {
  console.error('Failed to build rules:', error);
  process.exit(1);
});
