# Root Configuration & Monorepo Setup

## Monorepo Structure
- **Tool**: npm workspaces (`"workspaces": ["apps/*"]`)
- **Packages**: `@todo-app/backend`, `@todo-app/frontend`
- **Orchestration**: `concurrently` for parallel dev servers

## Node Version
- `.tool-versions`: `nodejs 22.13.0` (asdf)

## TypeScript (`tsconfig.json`)
- `strict: true`, `ES2022` target, `ESNext` modules
- `isolatedModules: true`, `resolveJsonModule: true`
- Backend extends with: `CommonJS` module, `emitDecoratorMetadata`
- Frontend extends with: `ESNext` module, `bundler` resolution, `react-jsx`, `noEmit`

## ESLint (`eslint.config.mjs`)
- **Version**: ESLint v9, flat config
- **Base**: eslint recommended + typescript-eslint recommended + prettier
- **Globals**: Node (backend), Browser (frontend), Jest (test files)
- **Ignores**: dist, build, node_modules, coverage, *.d.ts, playwright-report
- **JS files**: type-checked rules disabled

## Prettier (`.prettierrc`)
```json
{ "semi": true, "singleQuote": true, "trailingComma": "all", "printWidth": 80, "tabWidth": 2, "arrowParens": "always" }
```

## Prettier Ignore (`.prettierignore`)
- node_modules, dist, build, coverage, playwright-report, test-results, package-lock.json

## Git Ignore
- Build: node_modules, dist, build, coverage
- IDE: .idea, .vscode, *.swp
- OS: .DS_Store, Thumbs.db
- Env: .env, .env.local, .env.*.local
- Testing: test-results, playwright-report, blob-report
- Logs: *.log

## Scripts
| Script           | Command                                          |
|------------------|--------------------------------------------------|
| `dev`            | concurrently backend + frontend                  |
| `dev:backend`    | `npm run dev -w @todo-app/backend`               |
| `dev:frontend`   | `npm run dev -w @todo-app/frontend`              |
| `build`          | `npm run build --workspaces`                     |
| `test`           | `npm test --workspaces`                          |
| `test:e2e`       | `npx playwright test`                            |
| `lint`           | `eslint .`                                       |
| `lint:fix`       | `eslint . --fix`                                 |
| `format`         | `prettier --write .`                             |
| `format:check`   | `prettier --check .`                             |
