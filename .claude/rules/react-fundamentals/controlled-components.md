---
id: react-fundamentals-controlled-components
title: Use Controlled Components for Forms
severity: HIGH
category: react-fundamentals
impact: Ensures predictable form behavior and validation
tags: forms, state, controlled
---

# Description
For form inputs, use controlled components (value + onChange) instead of uncontrolled components (defaultValue + refs). This gives you full control over form state and enables validation.

# Incorrect Example
```tsx
function LoginForm() {
  const emailRef = useRef();

  const handleSubmit = (e) => {
    e.preventDefault();
    // Harder to validate, no real-time feedback
    const email = emailRef.current.value;
    login(email);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input ref={emailRef} defaultValue="" />
      <button type="submit">Submit</button>
    </form>
  );
}
```

# Correct Example
```tsx
function LoginForm() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Invalid email');
      return;
    }
    login(email);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      {error && <span>{error}</span>}
      <button type="submit">Submit</button>
    </form>
  );
}
```

# Why This Matters
- Enables real-time validation
- Single source of truth for form state
- Easier to implement complex form logic
- Better user experience

# Related Rules
- rendering-key-prop
