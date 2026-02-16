---
id: javascript-heavy-computations
title: Move Heavy Computations to Web Workers
severity: MEDIUM
category: javascript
impact: Prevents blocking the main thread
tags: web-workers, performance, threading
---

# Description
For CPU-intensive operations (large array processing, complex calculations, data transformations), use Web Workers to avoid blocking the main thread and keeping the UI responsive.

# Incorrect Example
```tsx
function DataProcessor({ data }) {
  const [processed, setProcessed] = useState(null);

  useEffect(() => {
    // Blocks main thread for large datasets
    const result = data.map(item => {
      // Complex computation
      return expensiveTransform(item);
    });
    setProcessed(result);
  }, [data]);

  return <div>{/* UI freezes during processing */}</div>;
}
```

# Correct Example
```tsx
function DataProcessor({ data }) {
  const [processed, setProcessed] = useState(null);

  useEffect(() => {
    const worker = new Worker('/data-processor-worker.js');

    worker.postMessage(data);

    worker.onmessage = (e) => {
      setProcessed(e.data);
      worker.terminate();
    };

    return () => worker.terminate();
  }, [data]);

  return <div>{/* UI remains responsive */}</div>;
}
```

# Why This Matters
- Keeps UI responsive during heavy computations
- Prevents frame drops and janky interactions
- Improves perceived performance

# Related Rules
- rerender-usememo-expensive
