# TODO App Monorepo

## Overview
Full-stack TODO application monorepo with NestJS backend and React frontend.
Manages tasks with CRUD operations, filtering, and responsive design.

## Tech Stack
- **Monorepo**: npm workspaces
- **Backend**: NestJS 11, TypeScript, class-validator
- **Frontend**: React 19, Vite 6, TypeScript
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite` plugin — no PostCSS/tailwind config files)
- **Unit Tests**: Jest 29 + `@testing-library/react` (frontend), Jest 29 + `@nestjs/testing` (backend)
- **E2E Tests**: Playwright (Chromium)
- **Linting**: ESLint v9 flat config + Prettier
- **Runtime**: Node.js >= 20, npm >= 10

## Project Structure
```
apps/
├── backend/                 # @todo-app/backend — NestJS REST API (port 3000)
│   ├── src/
│   │   ├── main.ts          # Bootstrap: CORS, ValidationPipe
│   │   ├── app.module.ts    # Root module
│   │   └── todos/           # Todos feature module
│   │       ├── todos.controller.ts / service.ts / module.ts
│   │       ├── dto/         # CreateTodoDto, UpdateTodoDto (class-validator)
│   │       └── entities/    # Todo entity
│   ├── test/                # NestJS e2e tests (supertest)
│   └── jest.config.ts
└── frontend/                # @todo-app/frontend — React SPA (port 5173)
    ├── src/
    │   ├── main.tsx / App.tsx / index.css
    │   ├── components/      # TodoForm, TodoItem, TodoList
    │   ├── hooks/           # useTodos (API + state management)
    │   └── types/           # Todo interface, FilterStatus
    ├── vite.config.ts       # React + Tailwind plugins, /todos proxy → :3000
    └── jest.config.ts
e2e/                         # Playwright browser E2E tests
playwright.config.ts         # Auto-starts both servers
eslint.config.mjs            # Shared ESLint v9 flat config
.prettierrc                  # Prettier settings
tsconfig.json                # Base TypeScript config
```

## Development

```bash
npm install              # Install all dependencies
npm run dev              # Start both servers concurrently
npm run dev:backend      # Backend only (NestJS --watch, port 3000)
npm run dev:frontend     # Frontend only (Vite, port 5173)
npm run build            # Build all apps
```

## Testing

```bash
npm test                                       # All unit tests
npm test --workspace=@todo-app/backend         # Backend unit tests
npm test --workspace=@todo-app/frontend        # Frontend unit tests
npm run test:e2e                               # Playwright E2E tests
```

## Linting & Formatting

```bash
npm run lint             # ESLint check
npm run lint:fix         # ESLint auto-fix
npm run format           # Prettier write
npm run format:check     # Prettier check
```

## API Endpoints
| Method | Path | Description |
|--------|------|-------------|
| GET | /todos | List all todos |
| POST | /todos | Create todo `{ title, description? }` |
| PATCH | /todos/:id | Update todo `{ title?, description?, completed? }` |
| DELETE | /todos/:id | Delete todo |
| GET | / | Health check |

## Conventions
- TypeScript strict mode everywhere
- ESLint v9 flat config shared at root (no per-app configs)
- Prettier: single quotes, trailing commas, semicolons
- Backend: co-located `.spec.ts` test files; CommonJS modules (NestJS requirement)
- Frontend: `__tests__/` directories for component tests; ESM modules
- `data-testid` attributes on interactive elements for E2E selectors
- In-memory storage (Map) — data resets on server restart
- Vite proxy: `/todos` → backend, so frontend uses relative URLs

## Automated Code Review

This project includes an automated Code Review Agent powered by Claude that reviews React code in pull requests.

**How it works**:
- ✅ Runs automatically when a PR is opened (GitHub Actions)
- ✅ Reviews React files in `apps/frontend/` against Vercel best practices
- ✅ Posts inline comments on specific lines + summary comment
- ✅ Deterministic (same code = same output)
- ✅ Deduplicates comments (won't re-comment on same issues)

**Rules location**: `.claude/rules/` (12 rules across 8 categories)
**Documentation**: See `adw/README.md` for setup and usage

**Team members**: To add or modify rules, see `.claude/rules/README.md`

## Detailed Context (`.claude/docs/`)
For deeper architecture details, read these files as needed:
- `.claude/docs/backend.md` — Entity shapes, service methods, API details, patterns
- `.claude/docs/frontend.md` — Component props, useTodos hook API, types, styling
- `.claude/docs/testing.md` — Unit test patterns, E2E scenarios, all data-testid selectors
- `.claude/docs/config.md` — Root configs, monorepo setup, TSConfig, ESLint, Prettier
- `.claude/rules/` — Code review rules (Vercel React best practices)
