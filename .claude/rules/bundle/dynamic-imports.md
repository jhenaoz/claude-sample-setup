---
id: bundle-dynamic-imports
title: Use Dynamic Imports for Code Splitting
severity: HIGH
category: bundle
impact: Reduces initial bundle size by 20-50%
tags: bundle, lazy-loading, performance
---

# Description
Use dynamic `import()` for large dependencies or routes that aren't needed immediately. This enables code splitting and reduces the initial bundle size.

# Incorrect Example
```tsx
import HeavyChart from 'heavy-chart-library';

function Dashboard() {
  return (
    <div>
      <HeavyChart data={data} />
    </div>
  );
}
```

# Correct Example
```tsx
import { lazy, Suspense } from 'react';

const HeavyChart = lazy(() => import('heavy-chart-library'));

function Dashboard() {
  return (
    <div>
      <Suspense fallback={<div>Loading chart...</div>}>
        <HeavyChart data={data} />
      </Suspense>
    </div>
  );
}
```

# Why This Matters
- Reduces initial JavaScript bundle size
- Faster Time-to-Interactive (TTI)
- Users only download code they actually use

# Related Rules
- bundle-tree-shaking
