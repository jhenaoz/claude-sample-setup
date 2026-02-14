# Frontend Architecture

## Structure
```
apps/frontend/src/
├── main.tsx              # createRoot, StrictMode
├── index.css             # @import 'tailwindcss'
├── App.tsx               # Layout shell, error banner, wires hook to components
├── setupTests.ts         # imports @testing-library/jest-dom
├── types/
│   └── todo.ts           # Todo interface, FilterStatus type
├── hooks/
│   └── useTodos.ts       # All API + state logic
└── components/
    ├── TodoForm.tsx       # Add todo form (title + description inputs)
    ├── TodoList.tsx       # Filter buttons + mapped TodoItems
    ├── TodoItem.tsx       # Display/edit/delete single todo
    └── __tests__/
        ├── TodoForm.test.tsx
        ├── TodoList.test.tsx
        └── TodoItem.test.tsx
```

## Types
```typescript
interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  createdAt: string;    // ISO string (note: backend sends Date objects)
  updatedAt: string;
}
type FilterStatus = 'all' | 'active' | 'completed';
```

## Component Props
- **TodoForm**: `{ onAdd: (title: string, description?: string) => Promise<void> }`
- **TodoList**: `{ todos, filter, onFilterChange, onToggle, onUpdate, onDelete }`
- **TodoItem**: `{ todo, onToggle, onUpdate, onDelete }`

## useTodos Hook
**State**: todos[], filter, loading, error
**Returns**: { todos (filtered), allTodos, filter, setFilter, loading, error, addTodo, toggleTodo, updateTodo, deleteTodo, refetch }

**API calls** (all use relative `/todos` URL, proxied to backend):
- `fetchTodos()` — GET, called on mount
- `addTodo(title, description?)` — POST
- `toggleTodo(id)` — PATCH `{ completed: !current }`
- `updateTodo(id, { title?, description? })` — PATCH
- `deleteTodo(id)` — DELETE

**Filtering**: client-side via `.filter()` on todos array

## Styling
- Tailwind CSS v4 via `@tailwindcss/vite` plugin (no config files)
- Dark mode support: `dark:` prefixed classes (prefers-color-scheme)
- Mobile-first responsive: `sm:` breakpoint
- Completed todos: `line-through` class on title

## Vite Config
- Plugins: `react()`, `tailwindcss()`
- Port: 5173
- Proxy: `/todos` → `http://localhost:3000` (changeOrigin: true)

## Test Patterns
- Jest + @testing-library/react + user-event
- CSS mocked via identity-obj-proxy
- App.test.tsx: mocks entire useTodos hook
- Component tests: test rendering, user interactions, callback invocations
- No API mocking in component tests (callbacks are jest.fn())

## Quirks
- No per-operation loading states (only initial fetch)
- Error state not auto-cleared
- Empty description sent as `undefined` (not empty string)
- `document.getElementById('root')!` non-null assertion in main.tsx
