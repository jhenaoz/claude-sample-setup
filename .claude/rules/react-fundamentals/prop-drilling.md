---
id: react-fundamentals-prop-drilling
title: Avoid Deep Prop Drilling
severity: MEDIUM
category: react-fundamentals
impact: Improves maintainability and reduces coupling
tags: props, context, architecture
---

# Description
When passing props through multiple layers of components (3+ levels), consider using Context API, composition, or state management libraries instead of prop drilling.

# Incorrect Example
```tsx
function App() {
  const [user, setUser] = useState(null);
  return <Layout user={user} />;
}

function Layout({ user }) {
  return <Sidebar user={user} />;
}

function Sidebar({ user }) {
  return <UserMenu user={user} />;
}

function UserMenu({ user }) {
  return <UserAvatar user={user} />;
}

function UserAvatar({ user }) {
  // Finally used here! (4 levels deep)
  return <img src={user.avatar} />;
}
```

# Correct Example
```tsx
const UserContext = createContext(null);

function App() {
  const [user, setUser] = useState(null);

  return (
    <UserContext.Provider value={user}>
      <Layout />
    </UserContext.Provider>
  );
}

function UserAvatar() {
  // Direct access without drilling
  const user = useContext(UserContext);
  return <img src={user.avatar} />;
}
```

# Why This Matters
- Reduces component coupling
- Easier to refactor component tree
- More maintainable codebase
- Components are more reusable

# Related Rules
- advanced-error-boundaries
