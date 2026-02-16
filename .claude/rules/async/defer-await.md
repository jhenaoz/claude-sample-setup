---
id: async-defer-await
title: Defer Await Until Needed
severity: HIGH
category: async
impact: Avoids blocking unused code paths
tags: async, performance, conditional
---

# Description
Move `await` operations into the branches where they're actually used. This prevents blocking execution when the awaited value isn't needed in all code paths.

# Incorrect Example
```tsx
async function handleAction(action: string) {
  const data = await fetchData();  // Blocks even if not needed

  if (action === 'skip') {
    return;
  }

  processData(data);
}
```

# Correct Example
```tsx
async function handleAction(action: string) {
  if (action === 'skip') {
    return;
  }

  const data = await fetchData();  // Only blocks when needed
  processData(data);
}
```

# Why This Matters
- Reduces unnecessary API calls and wait time
- Improves perceived performance for users
- Can eliminate entire round trips in conditional flows

# Related Rules
- async-promise-all
