---
id: rendering-avoid-inline-objects
title: Avoid Inline Objects in JSX
severity: MEDIUM
category: rendering
impact: Prevents unnecessary re-renders and reconciliation
tags: jsx, objects, performance
---

# Description
Don't create objects or arrays inline in JSX, especially as props. This creates new references on every render, breaking referential equality and causing unnecessary re-renders.

# Incorrect Example
```tsx
function Component() {
  return (
    <div>
      {/* New object on every render */}
      <Child style={{ color: 'red' }} />

      {/* New array on every render */}
      <List items={[1, 2, 3]} />
    </div>
  );
}
```

# Correct Example
```tsx
const STYLE = { color: 'red' };
const ITEMS = [1, 2, 3];

function Component() {
  return (
    <div>
      {/* Stable reference */}
      <Child style={STYLE} />
      <List items={ITEMS} />
    </div>
  );
}

// Or for dynamic values:
function Component({ color }) {
  const style = useMemo(() => ({ color }), [color]);

  return <Child style={style} />;
}
```

# Why This Matters
- Prevents unnecessary re-renders of child components
- Makes React.memo and shallow comparison effective
- Reduces reconciliation work

# Related Rules
- rerender-usecallback-props
