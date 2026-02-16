---
id: rerender-usecallback-props
title: Wrap Callbacks Passed as Props
severity: MEDIUM
category: rerender
impact: Prevents unnecessary child re-renders
tags: useCallback, React.memo, performance
---

# Description
When passing callbacks as props to memoized components, wrap them in `useCallback` to maintain referential equality and prevent unnecessary child re-renders.

# Incorrect Example
```tsx
function Parent() {
  const [count, setCount] = useState(0);

  // New function reference on every render
  const handleClick = () => {
    console.log('clicked');
  };

  return <MemoizedChild onClick={handleClick} />;
}

const MemoizedChild = React.memo(({ onClick }) => {
  // Re-renders on every Parent render despite React.memo!
  return <button onClick={onClick}>Click me</button>;
});
```

# Correct Example
```tsx
function Parent() {
  const [count, setCount] = useState(0);

  // Stable function reference
  const handleClick = useCallback(() => {
    console.log('clicked');
  }, []);

  return <MemoizedChild onClick={handleClick} />;
}

const MemoizedChild = React.memo(({ onClick }) => {
  // Only re-renders when onClick actually changes
  return <button onClick={onClick}>Click me</button>;
});
```

# Why This Matters
- Prevents unnecessary re-renders of child components
- Makes React.memo and PureComponent effective
- Reduces wasted render cycles

# Related Rules
- rerender-usememo-expensive
