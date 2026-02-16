# ADW Code Review Agent

**A**gentic **D**evelopment **W**orkflows - Automated React code review powered by Claude

## Overview

This is a deterministic code linting agent that reviews React code in pull requests based on Vercel's best practices. It runs once when a PR is opened and provides inline comments and a summary.

### Key Features

- ✅ **Deterministic**: Same code = same output every time (temperature=0)
- ✅ **No Duplicates**: Hash-based deduplication prevents repeat comments
- ✅ **Vercel Best Practices**: Based on proven React performance patterns
- ✅ **Inline + Summary**: Both line-specific and overview comments
- ✅ **GitHub Actions**: Runs automatically on PR open

## Quick Start

### 1. Install Dependencies

```bash
cd adw
npm install
```

### 2. Build Rules Database (Only if Modifying Rules)

**Note**: Rules are stored in `.claude/rules/` (shared with the team) and compiled to `.claude/rules.json`. The compiled file is committed to the repository. You only need to rebuild if you add or modify rules.

```bash
npm run build:rules
```

This compiles all Markdown rules from `.claude/rules/` into `.claude/rules.json`.

**When to rebuild**:
- ✅ After adding a new rule file to `.claude/rules/`
- ✅ After modifying existing rule content
- ✅ After changing rule frontmatter (severity, category, etc.)
- ❌ NOT needed for normal PR reviews (rules.json is already compiled)

### 3. Configure Secrets

#### Get Anthropic API Key

1. Go to [console.anthropic.com/settings/keys](https://console.anthropic.com/settings/keys)
2. Click "Create Key"
3. Copy the key (starts with `sk-ant-`)

#### Add to GitHub Secrets

1. Go to your repository on GitHub
2. Navigate to **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret**
4. Name: `ANTHROPIC_API_KEY`
5. Value: Paste your API key
6. Click **Add secret**

**Note**: `GITHUB_TOKEN` is automatically provided by GitHub Actions.

### 4. Test Locally (Optional)

```bash
# Set environment variables
export ANTHROPIC_API_KEY=sk-ant-...
export GITHUB_TOKEN=ghp_...  # Personal Access Token for testing
export PR_NUMBER=1
export HEAD_SHA=$(git rev-parse HEAD)
export BASE_SHA=$(git rev-parse main)
export BASE_REF=main
export REPO_OWNER=your-username
export REPO_NAME=your-repo

# Run review
npm run review
```

Or use the test helper:

```bash
COMMIT_SHA=HEAD npm run test:local
```

## How It Works

### Workflow

```
PR Opened
    ↓
Get PR Diff (head vs base branch)
    ↓
Filter React Files (.tsx/.jsx in apps/frontend/)
    ↓
Load Vercel Best Practices Rules
    ↓
Load Existing PR Comments (deduplication)
    ↓
Send to Claude API (temperature=0, strict linter mode)
    ↓
Parse JSON Response (issues + summary)
    ↓
Filter Duplicate Issues (by file:line:ruleId hash)
    ↓
Post NEW Comments to GitHub (inline + summary)
```

### Trigger

The GitHub Action runs **only once** when a PR is opened (`types: [opened]`). It does NOT run on subsequent commits to keep results predictable.

### Scope

Reviews **only**:
- React files (`.tsx`, `.jsx`)
- In `apps/frontend/` directory
- Changed lines (marked with `+` in diff)

### Determinism

- **temperature=0** in Claude API for consistent results
- **Strict system prompt**: "You are a linter, not a reviewer"
- **Hash-based deduplication**: md5(file:line:ruleId)
- **Only Vercel rules**: No creative suggestions

## Rules System

### Categories

Rules are organized into 8 categories:

1. **async** - Eliminate waterfalls, use Promise.all
2. **bundle** - Dynamic imports, code splitting
3. **client-data** - Avoid useEffect waterfalls
4. **rerender** - useMemo, useCallback optimization
5. **rendering** - Avoid inline objects, stable keys
6. **javascript** - Web Workers for heavy computations
7. **advanced** - Error boundaries, Suspense
8. **react-fundamentals** - Controlled components, avoid prop drilling

### Adding New Rules

Rules are stored in `.claude/rules/` at the project root (shared with the team).

1. Copy `.claude/rules/_template.md` to the appropriate category folder
2. Fill in the frontmatter (id, title, severity, etc.)
3. Add description, incorrect/correct examples
4. Run `cd adw && npm run build:rules` to compile to `.claude/rules.json`
5. Commit both the new `.md` file and updated `.claude/rules.json`

Example:

```markdown
---
id: async-defer-await
title: Defer Await Until Needed
severity: HIGH
category: async
impact: Avoids blocking unused code paths
tags: async, performance, conditional
---

# Description
Move `await` operations into branches where they're used.

# Incorrect Example
\```tsx
const data = await fetchData();
if (action === 'skip') return;
processData(data);
\```

# Correct Example
\```tsx
if (action === 'skip') return;
const data = await fetchData();
processData(data);
\```

# Why This Matters
- Reduces unnecessary API calls
- Improves perceived performance
```

### Severity Levels

- **CRITICAL**: 2-10× performance improvement or prevents bugs
- **HIGH**: Significant performance gain or best practice violation
- **MEDIUM**: Moderate improvement or code quality issue
- **LOW**: Minor optimization or style preference

## Scripts

```bash
# Build rules database from Markdown files
npm run build:rules

# Run code review (requires env vars)
npm run review

# Run tests
npm test
npm run test:watch

# Local testing helper
npm run test:local
```

## Project Structure

```
adw/
├── src/
│   ├── index.ts                 # Main orchestrator
│   ├── config.ts                # Environment validation
│   ├── git/                     # Git diff parsing
│   │   ├── pr-analyzer.ts       # Get PR diff (head vs base)
│   │   ├── diff-parser.ts       # Parse unified diff format
│   │   └── file-filter.ts       # Filter React files
│   ├── claude/                  # Claude API integration
│   │   ├── client.ts            # API wrapper (temperature=0)
│   │   ├── prompt-builder.ts    # Build linter prompt
│   │   ├── response-parser.ts   # Parse + validate JSON
│   │   └── rate-limiter.ts      # API rate limiting
│   ├── github/                  # GitHub API integration
│   │   ├── client.ts            # Octokit wrapper
│   │   ├── deduplication.ts     # Hash-based duplicate detection
│   │   └── comment-publisher.ts # Format + post comments
│   └── utils/                   # Shared utilities
│       ├── logger.ts            # Structured logging
│       ├── error-handler.ts     # Error handling
│       └── types.ts             # TypeScript types
├── rules/                       # Best practices rules
│   ├── async/                   # Async patterns
│   ├── bundle/                  # Bundle optimization
│   ├── client-data/             # Client data fetching
│   ├── rerender/                # Re-render optimization
│   ├── rendering/               # Rendering performance
│   ├── javascript/              # JavaScript performance
│   ├── advanced/                # Advanced patterns
│   └── react-fundamentals/      # React fundamentals
├── scripts/
│   ├── build-rules.ts           # Compile rules → JSON
│   └── test-local.ts            # Local testing helper
└── __tests__/                   # Unit tests
    └── fixtures/                # Test fixtures
```

## Troubleshooting

### Error: "ANTHROPIC_API_KEY is required"

**Cause**: Missing or invalid API key

**Fix**:
1. Check that the secret is added in GitHub (Settings → Secrets → Actions)
2. Ensure the secret name is exactly `ANTHROPIC_API_KEY`
3. Verify the key starts with `sk-ant-`

### Error: "Rules database not found"

**Cause**: Rules haven't been compiled

**Fix**:
```bash
cd adw
npm run build:rules
```

Make sure `rules.json` exists at `adw/rules.json` after running.

### Error: "Failed to post comment: 422"

**Cause**: Line number not in diff range

**Fix**: This is expected for some edge cases (e.g., line was removed). The agent logs a warning and continues.

### Error: Rate limit exceeded

**Cause**: Too many API calls in a short time

**Fix**: Wait 1 minute and retry. The rate limiter should prevent this automatically.

### No comments posted

**Possible causes**:
1. No React files changed in `apps/frontend/`
2. All issues were duplicates (already commented)
3. Claude found no violations

**Check**:
- Look at the workflow logs in GitHub Actions
- Verify files are `.tsx` or `.jsx` in `apps/frontend/`
- Check existing PR comments for duplicates

## Cost Estimation

### Claude API Pricing (Sonnet 4.5)

- Input: $3 per million tokens
- Output: $15 per million tokens

### Typical Usage per PR

- **Small PR** (1-2 files, <100 lines): ~5k input + 2k output tokens = **$0.05**
- **Medium PR** (3-5 files, <500 lines): ~15k input + 5k output tokens = **$0.12**
- **Large PR** (10+ files, 1000+ lines): ~40k input + 10k output tokens = **$0.27**

**Monthly estimate** (assuming 50 PRs/month):
- Small PRs: $2.50/month
- Medium PRs: $6/month
- Large PRs: $13.50/month

## Design Principles

1. **Determinism**: Same code MUST produce same output
2. **No Duplicates**: Hash-based deduplication prevents repeat comments
3. **Precision**: Only comment on changed lines (+), never context
4. **Actionability**: Every issue includes severity, message, and suggestion
5. **Efficiency**: Skip empty diffs, filter files early, rate limiting
6. **Transparency**: Detailed logs, graceful error handling
7. **Extensibility**: Rules in Markdown, easy to add/modify
8. **Developer Experience**: Inline + summary comments, clear messages

## References

- [Vercel React Best Practices](https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices)
- [Anthropic SDK Documentation](https://docs.anthropic.com/en/api/getting-started)
- [Octokit REST API](https://octokit.github.io/rest.js/)
- [GitHub Actions Workflow Syntax](https://docs.github.com/en/actions/reference/workflow-syntax-for-github-actions)

## License

MIT
