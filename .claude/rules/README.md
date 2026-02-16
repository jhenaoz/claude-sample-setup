# React Best Practices Rules

This directory contains code review rules for the **Automated Code Review Agent**, based on Vercel's React best practices.

**Location**: `.claude/rules/` (shared with entire team alongside project documentation)

## How It Works

1. Rules are written as Markdown files in this directory
2. The build script compiles them into `.claude/rules.json`
3. The Code Review Agent loads this JSON when reviewing PRs
4. Comments are posted automatically when a PR is opened

## Structure

Rules are organized into 8 categories:

- **async/** - Async patterns and waterfall elimination
- **bundle/** - Bundle size optimization
- **client-data/** - Client-side data fetching patterns
- **rerender/** - Re-render optimization
- **rendering/** - Rendering performance
- **javascript/** - JavaScript performance
- **advanced/** - Advanced React patterns
- **react-fundamentals/** - Core React best practices

## Rule Format

Each rule is a Markdown file with YAML frontmatter:

```markdown
---
id: category-rule-name
title: Human Readable Title
severity: HIGH
category: async
impact: Short description of impact
tags: tag1, tag2, tag3
---

# Description
Detailed description...

# Incorrect Example
\```tsx
// Bad code
\```

# Correct Example
\```tsx
// Good code
\```

# Why This Matters
- Explanation...

# Related Rules
- other-rule-id
```

## Adding New Rules

1. Copy `.claude/rules/_template.md` to the appropriate category folder
2. Fill in the frontmatter and sections
3. From the `adw/` directory, run:
   ```bash
   cd adw
   npm run build:rules
   ```
4. Commit both the new `.md` file and updated `.claude/rules.json`
5. Rules are automatically sorted by severity

## Building Rules

From the project root:

```bash
cd adw
npm run build:rules
```

This compiles all `.md` files from `.claude/rules/` into `.claude/rules.json`.

**Note**: `rules.json` is committed to the repository. Only rebuild when adding/modifying rules.

## Severity Levels

- **CRITICAL**: 2-10× performance improvement or prevents bugs
- **HIGH**: Significant performance gain or best practice violation
- **MEDIUM**: Moderate improvement or code quality issue
- **LOW**: Minor optimization or style preference
