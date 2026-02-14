# Testing Guide

## Unit Tests (Jest)

### Run Commands
```bash
npm test                                       # All workspaces
npm test --workspace=@todo-app/backend         # Backend only
npm test --workspace=@todo-app/frontend        # Frontend only
```

### Backend Tests
- **Co-located** `.spec.ts` files alongside source
- `todos.service.spec.ts` — 8 tests (CRUD + errors)
- `todos.controller.spec.ts` — 4 tests (real service injection)
- `test/app.e2e-spec.ts` — 7 tests (supertest, ValidationPipe applied)
- Environment: `node`
- Transform: `ts-jest`

### Frontend Tests
- **`__tests__/`** directories inside `components/`
- `App.test.tsx` — mocks useTodos, tests static rendering
- `TodoForm.test.tsx` — form submission, empty title rejection, input clearing
- `TodoList.test.tsx` — list rendering, filter buttons, empty state
- `TodoItem.test.tsx` — toggle, delete, edit mode, line-through styling
- Environment: `jsdom`
- CSS: `identity-obj-proxy`
- Setup: `setupTests.ts` (imports jest-dom matchers)

## E2E Tests (Playwright)

### Run Command
```bash
npm run test:e2e
```

### Config (`playwright.config.ts`)
- Browser: Chromium only (Desktop Chrome)
- Base URL: `http://localhost:5173`
- Auto-starts both backend (port 3000) and frontend (port 5173)
- Retries: 0 local, 2 CI
- Workers: unlimited local, 1 CI
- Trace: on-first-retry

### Test File: `e2e/todo.spec.ts` (8 tests)
1. Display heading
2. Add simple todo
3. Add todo with description
4. Toggle completion (checks `line-through`)
5. Delete todo
6. Edit todo (edit mode → save)
7. Filter todos (active/completed/all)
8. Empty state message

### data-testid Selectors
| Selector               | Element                        |
|------------------------|--------------------------------|
| `todo-title-input`     | Title input field              |
| `todo-description-input` | Description input field      |
| `todo-submit-btn`      | Submit/Create button           |
| `todo-item`            | Todo item container            |
| `todo-title`           | Todo title text                |
| `todo-description`     | Todo description text          |
| `todo-checkbox`        | Completion checkbox            |
| `todo-delete-btn`      | Delete button                  |
| `todo-edit-btn`        | Edit button                    |
| `todo-edit-title`      | Editable title input           |
| `todo-save-btn`        | Save button (edit mode)        |
| `filter-all`           | "All" filter button            |
| `filter-active`        | "Active" filter button         |
| `filter-completed`     | "Completed" filter button      |
| `empty-message`        | Empty state message            |
