---
id: advanced-error-boundaries
title: Wrap Components with Error Boundaries
severity: HIGH
category: advanced
impact: Prevents entire app crashes from component errors
tags: error-handling, resilience, boundaries
---

# Description
Use Error Boundaries to catch React errors in component trees and display fallback UI instead of crashing the entire application.

# Incorrect Example
```tsx
function App() {
  return (
    <div>
      {/* If UserProfile crashes, entire app crashes */}
      <UserProfile userId={userId} />
      <Dashboard />
    </div>
  );
}
```

# Correct Example
```tsx
function App() {
  return (
    <div>
      <ErrorBoundary fallback={<ProfileError />}>
        <UserProfile userId={userId} />
      </ErrorBoundary>

      <ErrorBoundary fallback={<DashboardError />}>
        <Dashboard />
      </ErrorBoundary>
    </div>
  );
}

class ErrorBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}
```

# Why This Matters
- Prevents complete app crashes
- Isolates failures to specific features
- Improves user experience during errors

# Related Rules
- advanced-suspense-boundaries
