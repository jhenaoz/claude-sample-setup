---
id: rendering-key-prop
title: Use Stable Keys for Lists
severity: HIGH
category: rendering
impact: Prevents incorrect rendering and performance issues
tags: key, lists, correctness
---

# Description
Always use stable, unique keys when rendering lists. Never use array indices as keys when the list can be reordered, filtered, or have items added/removed.

# Incorrect Example
```tsx
function TodoList({ todos }) {
  return (
    <ul>
      {todos.map((todo, index) => (
        // BAD: Index as key causes bugs when list changes
        <TodoItem key={index} todo={todo} />
      ))}
    </ul>
  );
}
```

# Correct Example
```tsx
function TodoList({ todos }) {
  return (
    <ul>
      {todos.map((todo) => (
        // GOOD: Stable unique identifier
        <TodoItem key={todo.id} todo={todo} />
      ))}
    </ul>
  );
}
```

# Why This Matters
- Prevents React from reusing wrong component instances
- Avoids state bugs when list order changes
- Improves rendering performance
- Critical for correctness, not just optimization

# Related Rules
- react-fundamentals-controlled-components
