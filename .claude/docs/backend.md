# Backend Architecture

## Structure
```
apps/backend/src/
├── main.ts              # Bootstrap: CORS (localhost:5173), ValidationPipe (whitelist+transform)
├── app.module.ts        # Root module → imports TodosModule
├── app.controller.ts    # GET / → { status: 'ok' }
├── app.service.ts       # getHealth()
└── todos/
    ├── todos.module.ts
    ├── todos.controller.ts
    ├── todos.service.ts
    ├── dto/
    │   ├── create-todo.dto.ts    # title (required), description (optional)
    │   └── update-todo.dto.ts    # title?, description?, completed? (all optional)
    └── entities/
        └── todo.entity.ts        # id, title, description?, completed, createdAt, updatedAt
```

## Todo Entity
```typescript
class Todo {
  id!: string;           // crypto.randomUUID()
  title!: string;
  description?: string;
  completed!: boolean;   // defaults false
  createdAt!: Date;
  updatedAt!: Date;
}
```

## API Endpoints
| Method | Path        | Status | Body                              |
|--------|-------------|--------|-----------------------------------|
| GET    | /           | 200    | { status: 'ok' }                 |
| GET    | /todos      | 200    | Todo[]                            |
| POST   | /todos      | 201    | { title, description? }           |
| PATCH  | /todos/:id  | 200    | { title?, description?, completed? } |
| DELETE | /todos/:id  | 204    | (no body)                         |

## Service Methods
- `findAll(): Todo[]` — returns all from Map
- `findOne(id): Todo` — throws NotFoundException if missing
- `create(dto): Todo` — generates UUID, sets timestamps, completed=false
- `update(id, dto): Todo` — spread merge, updates updatedAt
- `remove(id): void` — throws NotFoundException if missing

## Key Patterns
- **Storage**: `Map<string, Todo>` (in-memory, ephemeral)
- **Validation**: class-validator decorators on DTOs, global ValidationPipe
- **Update**: spread operator `{ ...todo, ...dto, updatedAt: new Date() }`
- **Errors**: only NotFoundException (404); validation errors auto 400
- **CORS**: hardcoded to `http://localhost:5173`
- **Module**: CommonJS (NestJS requirement), `emitDecoratorMetadata: true`

## Test Files
- `todos.service.spec.ts` — 8 tests (CRUD, error cases)
- `todos.controller.spec.ts` — 4 tests (uses real service, not mocked)
- `test/app.e2e-spec.ts` — 7 tests (supertest, full app, includes validation)
