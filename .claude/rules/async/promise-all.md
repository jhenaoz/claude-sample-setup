---
id: async-promise-all
title: Use Promise.all for Parallel Operations
severity: CRITICAL
category: async
impact: Eliminates request waterfalls, 2-10x performance improvement
tags: async, performance, parallel
---

# Description
When multiple async operations don't depend on each other, use `Promise.all()` to run them in parallel instead of sequentially awaiting each one.

# Incorrect Example
```tsx
async function loadData() {
  const user = await fetchUser();
  const posts = await fetchPosts();  // Waterfall! Waits for user first
  const comments = await fetchComments();  // Waterfall! Waits for posts

  return { user, posts, comments };
}
```

# Correct Example
```tsx
async function loadData() {
  const [user, posts, comments] = await Promise.all([
    fetchUser(),
    fetchPosts(),
    fetchComments(),
  ]);

  return { user, posts, comments };
}
```

# Why This Matters
- Eliminates request waterfalls (sequential delays)
- Can reduce loading time from 3 seconds to 1 second (3x faster)
- Critical for perceived performance

# Related Rules
- async-defer-await
