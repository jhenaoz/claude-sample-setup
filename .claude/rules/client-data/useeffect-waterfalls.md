---
id: client-data-useeffect-waterfalls
title: Avoid useEffect Waterfalls
severity: HIGH
category: client-data
impact: Prevents sequential data fetching delays
tags: useEffect, data-fetching, performance
---

# Description
Don't chain useEffect hooks for data fetching. This creates waterfalls where one fetch waits for another to complete, multiplying loading times.

# Incorrect Example
```tsx
function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    fetchUser(userId).then(setUser);
  }, [userId]);

  useEffect(() => {
    if (user) {
      fetchPosts(user.id).then(setPosts);  // Waterfall!
    }
  }, [user]);

  // ...
}
```

# Correct Example
```tsx
function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    Promise.all([
      fetchUser(userId),
      fetchPosts(userId),
    ]).then(([userData, postsData]) => {
      setUser(userData);
      setPosts(postsData);
    });
  }, [userId]);

  // Or use a data fetching library like SWR/React Query
}
```

# Why This Matters
- Eliminates sequential delays in data loading
- Reduces total loading time significantly
- Better user experience with faster data display

# Related Rules
- async-promise-all
