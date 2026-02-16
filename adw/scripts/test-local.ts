#!/usr/bin/env node

import { execSync } from 'child_process';

/**
 * Local testing script
 * Sets up environment and runs the code review agent
 *
 * Usage:
 *   COMMIT_SHA=abc123 npm run test:local
 *   COMMIT_SHA=HEAD npm run test:local
 */

function testLocal() {
  const sha = process.env.COMMIT_SHA || 'HEAD';

  console.log('🧪 Testing code review agent locally...');
  console.log(`   Commit SHA: ${sha}`);
  console.log('');

  // Get HEAD and parent SHA
  const headSha = execSync(`git rev-parse ${sha}`, {
    encoding: 'utf-8',
  }).trim();

  const baseSha = execSync('git rev-parse main', {
    encoding: 'utf-8',
  }).trim();

  console.log(`   HEAD:  ${headSha.slice(0, 7)}`);
  console.log(`   BASE:  ${baseSha.slice(0, 7)}`);
  console.log('');

  // Get diff preview
  const diffStats = execSync(`git diff ${baseSha}...${headSha} --stat`, {
    encoding: 'utf-8',
  });

  console.log('Diff statistics:');
  console.log(diffStats);

  console.log('');
  console.log('To run the actual review, set these environment variables:');
  console.log('');
  console.log('  export ANTHROPIC_API_KEY=sk-ant-...');
  console.log('  export GITHUB_TOKEN=ghp_...');
  console.log('  export PR_NUMBER=1');
  console.log(`  export HEAD_SHA=${headSha}`);
  console.log(`  export BASE_SHA=${baseSha}`);
  console.log('  export BASE_REF=main');
  console.log('  export REPO_OWNER=jhenaoz');
  console.log('  export REPO_NAME=claude');
  console.log('');
  console.log('Then run: npm run review');
}

testLocal();
