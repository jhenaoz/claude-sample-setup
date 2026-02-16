---
id: rerender-usememo-expensive
title: Memoize Expensive Calculations
severity: MEDIUM
category: rerender
impact: Prevents redundant expensive computations
tags: useMemo, performance, memoization
---

# Description
Use `useMemo` to cache the results of expensive calculations that don't need to run on every render. This prevents unnecessary CPU work during re-renders.

# Incorrect Example
```tsx
function DataTable({ items }) {
  // This sorts on EVERY render, even if items haven't changed
  const sortedItems = items.sort((a, b) => a.value - b.value);

  return <div>{sortedItems.map(item => <Row key={item.id} item={item} />)}</div>;
}
```

# Correct Example
```tsx
function DataTable({ items }) {
  // Only re-sorts when items change
  const sortedItems = useMemo(
    () => items.sort((a, b) => a.value - b.value),
    [items]
  );

  return <div>{sortedItems.map(item => <Row key={item.id} item={item} />)}</div>;
}
```

# Why This Matters
- Prevents unnecessary CPU work on every render
- Especially important for large datasets or complex calculations
- Improves UI responsiveness during interactions

# Related Rules
- rerender-usecallback-props
