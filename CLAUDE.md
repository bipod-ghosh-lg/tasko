# CLAUDE.md — Fullstack Todo App

> This file is the single source of truth for Claude Code. Every decision about
> stack, structure, naming, testing, and scope is documented here. Read this
> entire file before writing any code.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [Out of Scope](#3-out-of-scope)
4. [Data Model](#4-data-model)
5. [Folder Structure](#5-folder-structure)
6. [Naming Conventions](#6-naming-conventions)
7. [Environment Variables](#7-environment-variables)
8. [Database Setup](#8-database-setup)
9. [Backend – Fastify API](#9-backend--fastify-api)
10. [Auth System](#10-auth-system)
11. [API Surface](#11-api-surface)
12. [Zod Schemas](#12-zod-schemas)
13. [Ownership Model](#13-ownership-model)
14. [Frontend – Next.js](#14-frontend--nextjs)
15. [Redux State Management](#15-redux-state-management)
16. [Frontend Pages & Components](#16-frontend-pages--components)
17. [API Response Contract](#17-api-response-contract)
18. [Error Handling](#18-error-handling)
19. [Testing Strategy](#19-testing-strategy)
20. [Build Order](#20-build-order)
21. [Key Constraints & Rules](#21-key-constraints--rules)

---

## 1. Project Overview

A fullstack project management / todo application where authenticated users can
create projects and manage tasks within those projects. Each task has a status,
priority, and optional due date. The app is single-tenant per user — every
query is scoped to the authenticated user's data.

---

## 2. Tech Stack

| Layer | Technology | Version |
|---|---|---|
| Database | PostgreSQL | 15+ |
| ORM | Prisma | latest |
| Backend framework | Fastify | v4 |
| Backend validation | Zod | v3 |
| Auth | JWT (jsonwebtoken) + bcrypt | latest |
| Frontend framework | Next.js | 14 (App Router) |
| Frontend styling | Tailwind CSS | v3 |
| Frontend state | Redux Toolkit + React Redux | latest |
| Testing | Vitest | latest |
| Language | TypeScript | 5+ (strict mode) |

---

## 3. Out of Scope

Do NOT plan, scaffold, or implement any of the following:

- Email verification
- Password reset flow
- OAuth / social login
- WebSocket / real-time updates
- File uploads or attachments
- Team collaboration (every project has exactly one owner)
- Notifications or reminders
- Calendar integration
- Mobile app
- Deployment configuration (Docker, CI/CD, cloud)

If a user prompt tries to pull these in, refuse and reference this file.

---

## 4. Data Model

### Prisma Schema

File: `backend/prisma/schema.prisma`

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id           String    @id @default(cuid())
  email        String    @unique
  passwordHash String
  name         String
  createdAt    DateTime  @default(now())
  projects     Project[]
}

model Project {
  id          String   @id @default(cuid())
  name        String
  description String?
  color       String   @default("#3b82f6")
  ownerId     String
  owner       User     @relation(fields: [ownerId], references: [id], onDelete: Cascade)
  tasks       Task[]
  createdAt   DateTime @default(now())
}

model Task {
  id          String     @id @default(cuid())
  title       String
  description String?
  status      TaskStatus @default(TODO)
  priority    Priority   @default(MEDIUM)
  dueDate     DateTime?
  projectId   String
  project     Project    @relation(fields: [projectId], references: [id], onDelete: Cascade)
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
}

enum TaskStatus {
  TODO
  IN_PROGRESS
  DONE
}

enum Priority {
  LOW
  MEDIUM
  HIGH
}
```

### Relationship Rules

- `User → Project`: one-to-many. Deleting a user cascades to all their projects.
- `Project → Task`: one-to-many. Deleting a project cascades to all its tasks.
- A task has no direct `userId` field. User ownership of a task is always derived
  through `task.project.ownerId`.

---

## 5. Folder Structure

```
/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   ├── src/
│   │   ├── server.ts              # Fastify app factory (exported for tests)
│   │   ├── index.ts               # Entry point — calls server.ts and listens
│   │   ├── config.ts              # Env var parsing and validation (Zod)
│   │   ├── db.ts                  # Prisma client singleton
│   │   ├── plugins/
│   │   │   ├── authenticate.ts    # JWT verify hook (decorates request.user)
│   │   │   └── errorHandler.ts    # Global Fastify error handler
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   │   ├── auth.routes.ts
│   │   │   │   ├── auth.controller.ts
│   │   │   │   ├── auth.service.ts
│   │   │   │   └── auth.schema.ts
│   │   │   ├── projects/
│   │   │   │   ├── projects.routes.ts
│   │   │   │   ├── projects.controller.ts
│   │   │   │   ├── projects.service.ts
│   │   │   │   └── projects.schema.ts
│   │   │   └── tasks/
│   │   │       ├── tasks.routes.ts
│   │   │       ├── tasks.controller.ts
│   │   │       ├── tasks.service.ts
│   │   │       └── tasks.schema.ts
│   │   └── utils/
│   │       ├── jwt.ts             # sign / verify helpers
│   │       ├── password.ts        # hash / compare helpers
│   │       └── errors.ts          # Custom error classes
│   ├── tests/
│   │   ├── helpers/
│   │   │   └── testClient.ts      # Build test app + seed helpers
│   │   ├── auth.test.ts
│   │   ├── projects.test.ts
│   │   └── tasks.test.ts
│   ├── package.json
│   ├── tsconfig.json
│   └── vitest.config.ts
│
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── layout.tsx              # Root layout (font, global styles)
    │   │   ├── page.tsx                # Root redirect (→ /dashboard or /login)
    │   │   ├── (auth)/
    │   │   │   ├── layout.tsx          # Auth layout (centered card)
    │   │   │   ├── login/
    │   │   │   │   └── page.tsx
    │   │   │   └── register/
    │   │   │       └── page.tsx
    │   │   └── (main)/
    │   │       ├── layout.tsx          # Main layout (sidebar + topbar)
    │   │       ├── dashboard/
    │   │       │   └── page.tsx        # Project grid with task counts
    │   │       └── projects/
    │   │           └── [id]/
    │   │               └── page.tsx    # Task list with filters
    │   ├── components/
    │   │   ├── ui/
    │   │   │   ├── Button.tsx
    │   │   │   ├── Input.tsx
    │   │   │   ├── Modal.tsx
    │   │   │   ├── Badge.tsx
    │   │   │   └── Spinner.tsx
    │   │   ├── auth/
    │   │   │   ├── LoginForm.tsx
    │   │   │   └── RegisterForm.tsx
    │   │   ├── projects/
    │   │   │   ├── ProjectCard.tsx
    │   │   │   ├── ProjectForm.tsx
    │   │   │   └── ProjectGrid.tsx
    │   │   └── tasks/
    │   │       ├── TaskCard.tsx
    │   │       ├── TaskForm.tsx
    │   │       ├── TaskList.tsx
    │   │       ├── TaskFilters.tsx
    │   │       └── StatusToggle.tsx
    │   ├── lib/
    │   │   ├── api.ts              # Typed fetch wrapper (all API calls live here)
    │   │   └── auth.ts             # Token storage helpers (localStorage)
    │   ├── hooks/
    │   │   ├── useProjects.ts
    │   │   ├── useProject.ts
    │   │   └── useTasks.ts
    │   └── types/
    │       └── index.ts            # Shared TS types (User, Project, Task)
    ├── package.json
    └── tsconfig.json
```

---

## 6. Naming Conventions

| Context | Convention | Example |
|---|---|---|
| Files | camelCase | `auth.service.ts`, `useProjects.ts` |
| Directories | camelCase | `modules/`, `testClient.ts` |
| Variables / functions | camelCase | `getUserById`, `passwordHash` |
| React components | PascalCase | `ProjectCard`, `TaskFilters` |
| Component files | PascalCase | `ProjectCard.tsx` |
| Prisma models | PascalCase | `User`, `Project`, `Task` |
| Enums (Prisma) | SCREAMING_SNAKE | `TODO`, `IN_PROGRESS`, `HIGH` |
| Env variables | SCREAMING_SNAKE | `DATABASE_URL`, `JWT_SECRET` |
| HTTP route paths | kebab-case | `/auth/register`, `/projects/:id/tasks` |
| Test files | `*.test.ts` | `auth.test.ts` |

---

## 7. Environment Variables

### Backend — `backend/.env`

```env
DATABASE_URL="postgresql://user:password@localhost:5432/todoapp"
JWT_SECRET="change-this-to-a-long-random-string-in-production"
JWT_EXPIRES_IN="7d"
PORT=3001
NODE_ENV="development"
```

### Frontend — `frontend/.env.local`

```env
NEXT_PUBLIC_API_URL="http://localhost:3001"
```

### Config validation — `backend/src/config.ts`

Parse and validate all env vars with Zod at startup. Throw if any required var
is missing. Export a typed `config` object — never access `process.env` directly
outside this file.

```typescript
import { z } from 'zod'

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(16),
  JWT_EXPIRES_IN: z.string().default('7d'),
  PORT: z.coerce.number().default(3001),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
})

export const config = envSchema.parse(process.env)
```

---

## 8. Database Setup

### Prisma Client Singleton — `backend/src/db.ts`

```typescript
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

### Commands

```bash
# Initial setup
cd backend
npx prisma migrate dev --name init

# After schema changes
npx prisma migrate dev --name <description>

# Generate client after pulling existing migrations
npx prisma generate

# Explore data
npx prisma studio
```

---

## 9. Backend – Fastify API

### Server Factory — `backend/src/server.ts`

```typescript
import Fastify from 'fastify'
import { authRoutes } from './modules/auth/auth.routes'
import { projectsRoutes } from './modules/projects/projects.routes'
import { tasksRoutes } from './modules/tasks/tasks.routes'
import { errorHandler } from './plugins/errorHandler'

export async function buildServer() {
  const app = Fastify({ logger: true })

  app.setErrorHandler(errorHandler)

  await app.register(authRoutes, { prefix: '/auth' })
  await app.register(projectsRoutes, { prefix: '/projects' })
  await app.register(tasksRoutes, { prefix: '/tasks' })

  return app
}
```

### Entry Point — `backend/src/index.ts`

```typescript
import { buildServer } from './server'
import { config } from './config'

async function main() {
  const app = await buildServer()
  await app.listen({ port: config.PORT, host: '0.0.0.0' })
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
```

### Module Pattern

Every module follows this exact four-file pattern:

- **`*.routes.ts`** — registers routes with Fastify, attaches authenticate hook
  where required
- **`*.controller.ts`** — thin layer: validate body/params with Zod, call
  service, return response
- **`*.service.ts`** — all business logic and Prisma queries live here
- **`*.schema.ts`** — Zod schemas for request/response validation

Controllers never query the database directly. Services never parse HTTP
requests.

---

## 10. Auth System

### Password Utilities — `backend/src/utils/password.ts`

```typescript
import bcrypt from 'bcrypt'

const SALT_ROUNDS = 12

export const hashPassword = (plain: string) => bcrypt.hash(plain, SALT_ROUNDS)
export const comparePassword = (plain: string, hash: string) => bcrypt.compare(plain, hash)
```

### JWT Utilities — `backend/src/utils/jwt.ts`

```typescript
import jwt from 'jsonwebtoken'
import { config } from '../config'

export interface JwtPayload {
  userId: string
  email: string
}

export const signToken = (payload: JwtPayload) =>
  jwt.sign(payload, config.JWT_SECRET, { expiresIn: config.JWT_EXPIRES_IN })

export const verifyToken = (token: string): JwtPayload =>
  jwt.verify(token, config.JWT_SECRET) as JwtPayload
```

### Authenticate Plugin — `backend/src/plugins/authenticate.ts`

This is a Fastify `preHandler` hook, not a global plugin — attach it explicitly
to each route that requires auth.

```typescript
import { FastifyRequest, FastifyReply } from 'fastify'
import { verifyToken } from '../utils/jwt'

export async function authenticate(request: FastifyRequest, reply: FastifyReply) {
  const header = request.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    return reply.status(401).send({ error: 'Missing or invalid authorization header' })
  }
  try {
    const token = header.slice(7)
    request.user = verifyToken(token)
  } catch {
    return reply.status(401).send({ error: 'Token expired or invalid' })
  }
}
```

Extend Fastify's TypeScript types in `backend/src/types/fastify.d.ts`:

```typescript
import { JwtPayload } from '../utils/jwt'

declare module 'fastify' {
  interface FastifyRequest {
    user: JwtPayload
  }
}
```

---

## 11. API Surface

All routes return `{ data: T }` on success or `{ error: string }` on failure.
All authenticated routes require `Authorization: Bearer <token>` header.
All routes validate inputs with Zod before touching the database.

### Auth Routes (`/auth`)

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | No | Create user, return JWT + user |
| POST | `/auth/login` | No | Verify credentials, return JWT + user |
| GET | `/auth/me` | Yes | Return current user (from token) |

### Project Routes (`/projects`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/projects` | Yes | List all projects owned by current user |
| POST | `/projects` | Yes | Create a new project |
| GET | `/projects/:id` | Yes | Get one project with task count |
| PATCH | `/projects/:id` | Yes | Update project fields |
| DELETE | `/projects/:id` | Yes | Delete project (cascades to tasks) |

### Task Routes

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/projects/:id/tasks` | Yes | List tasks — supports `?status=` and `?priority=` filters |
| POST | `/projects/:id/tasks` | Yes | Create task in project |
| PATCH | `/tasks/:id` | Yes | Update task fields |
| DELETE | `/tasks/:id` | Yes | Delete task |

Task list filters are optional query params. Both may be combined:
`GET /projects/:id/tasks?status=TODO&priority=HIGH`

---

## 12. Zod Schemas

### Auth Schemas — `backend/src/modules/auth/auth.schema.ts`

```typescript
import { z } from 'zod'

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1).max(100),
})

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
```

### Project Schemas — `backend/src/modules/projects/projects.schema.ts`

```typescript
import { z } from 'zod'

export const createProjectSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#3b82f6'),
})

export const updateProjectSchema = createProjectSchema.partial()

export const projectParamsSchema = z.object({
  id: z.string().cuid(),
})

export type CreateProjectInput = z.infer<typeof createProjectSchema>
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>
```

### Task Schemas — `backend/src/modules/tasks/tasks.schema.ts`

```typescript
import { z } from 'zod'

export const taskStatusEnum = z.enum(['TODO', 'IN_PROGRESS', 'DONE'])
export const taskPriorityEnum = z.enum(['LOW', 'MEDIUM', 'HIGH'])

export const createTaskSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  status: taskStatusEnum.default('TODO'),
  priority: taskPriorityEnum.default('MEDIUM'),
  dueDate: z.string().datetime().optional(),
})

export const updateTaskSchema = createTaskSchema.partial()

export const taskQuerySchema = z.object({
  status: taskStatusEnum.optional(),
  priority: taskPriorityEnum.optional(),
})

export const taskParamsSchema = z.object({
  id: z.string().cuid(),
})

export type CreateTaskInput = z.infer<typeof createTaskSchema>
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>
export type TaskQuery = z.infer<typeof taskQuerySchema>
```

---

## 13. Ownership Model

This is the most important security rule in the app. Every query that reads or
mutates a project or task MUST verify the current user is the owner.

### Rules

1. Every project query includes `ownerId: request.user.userId` in the Prisma
   `where` clause.
2. Tasks are never queried directly by `taskId` alone. The service always joins
   through the project to confirm `project.ownerId === request.user.userId`.
3. If ownership check fails, return `404` (not `403`) — do not reveal that the
   resource exists.

### Service Pattern Example

```typescript
// projects.service.ts
export async function getProjectById(projectId: string, userId: string) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, ownerId: userId },  // ownership enforced here
  })
  if (!project) throw new NotFoundError('Project not found')
  return project
}

// tasks.service.ts
export async function getTaskById(taskId: string, userId: string) {
  const task = await prisma.task.findFirst({
    where: {
      id: taskId,
      project: { ownerId: userId },  // ownership via join
    },
    include: { project: true },
  })
  if (!task) throw new NotFoundError('Task not found')
  return task
}
```

---

## 14. Frontend – Next.js

### Architecture Decisions

- Use the **App Router** exclusively. No Pages Router.
- Route groups organize the app into `(auth)` and `(main)` segments.
- All data fetching happens client-side via hooks (no RSC data fetching for
  authenticated content — the JWT is in localStorage and not available server-side).
- The `(main)` layout checks for a token on mount and redirects to `/login` if
  absent.
- **Redux Toolkit** (`@reduxjs/toolkit` + `react-redux`) is the state management
  library. All server-fetched data (projects, tasks, current user) lives in the
  Redux store. Local UI state (modal open/close, form fields) stays in
  component-level `useState`.

### Token Handling — `frontend/src/lib/auth.ts`

```typescript
const TOKEN_KEY = 'todoapp_token'

export const setToken = (token: string) => localStorage.setItem(TOKEN_KEY, token)
export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const removeToken = () => localStorage.removeItem(TOKEN_KEY)
export const isAuthenticated = () => !!getToken()
```

### API Client — `frontend/src/lib/api.ts`

All API calls go through this single file. It attaches the token header
automatically and normalises errors.

```typescript
const BASE_URL = process.env.NEXT_PUBLIC_API_URL

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken()
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.error ?? 'Request failed')
  return json.data
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  patch: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
}
```

### Shared Types — `frontend/src/types/index.ts`

```typescript
export interface User {
  id: string
  email: string
  name: string
  createdAt: string
}

export interface Project {
  id: string
  name: string
  description?: string
  color: string
  ownerId: string
  createdAt: string
  _count?: { tasks: number }
}

export interface Task {
  id: string
  title: string
  description?: string
  status: 'TODO' | 'IN_PROGRESS' | 'DONE'
  priority: 'LOW' | 'MEDIUM' | 'HIGH'
  dueDate?: string
  projectId: string
  createdAt: string
  updatedAt: string
}
```

---

## 15. Redux State Management

### Packages

```bash
npm install @reduxjs/toolkit react-redux
```

### Store Structure — `frontend/src/store/`

```
store/
├── index.ts          # configureStore — exports RootState, AppDispatch
├── hooks.ts          # typed useAppDispatch / useAppSelector
└── slices/
    ├── authSlice.ts      # current user
    ├── projectsSlice.ts  # projects list
    └── tasksSlice.ts     # tasks keyed by projectId
```

### Store Configuration — `frontend/src/store/index.ts`

```typescript
import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import projectsReducer from './slices/projectsSlice'
import tasksReducer from './slices/tasksSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    projects: projectsReducer,
    tasks: tasksReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
```

### Typed Hooks — `frontend/src/store/hooks.ts`

```typescript
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '.'

export const useAppDispatch = () => useDispatch<AppDispatch>()
export const useAppSelector = <T>(selector: (state: RootState) => T) =>
  useSelector(selector)
```

### Slice Shapes

**`authSlice`** — stores the current user after login/register or `/auth/me`:
```typescript
interface AuthState {
  user: User | null
  loading: boolean
  error: string | null
}
```
Async thunks: `fetchCurrentUser`.

**`projectsSlice`** — stores the full project list for the authenticated user:
```typescript
interface ProjectsState {
  items: Project[]
  loading: boolean
  error: string | null
}
```
Async thunks: `fetchProjects`, `createProject`, `deleteProject`.

**`tasksSlice`** — stores tasks keyed by `projectId` so navigating between
projects doesn't lose cached data:
```typescript
interface TasksState {
  byProjectId: Record<string, Task[]>
  loading: boolean
  error: string | null
}
```
Async thunks: `fetchTasks`, `createTask`, `updateTask`, `deleteTask`.

### Provider — `frontend/src/components/providers/ReduxProvider.tsx`

Because `store` is a module-level singleton, wrap the app in a client component
provider so Next.js server components are unaffected:

```typescript
'use client'
import { Provider } from 'react-redux'
import { store } from '@/store'

export function ReduxProvider({ children }: { children: React.ReactNode }) {
  return <Provider store={store}>{children}</Provider>
}
```

Mount it once in `frontend/src/app/layout.tsx` wrapping `{children}`.

### Hook Pattern

The existing hooks (`useProjects`, `useProject`, `useTasks`) are kept as the
public API. Internally they now dispatch thunks and read from `useAppSelector`
instead of using local `useState`. Components never import from the store
directly — they only use the hooks.

```typescript
// before
const [projects, setProjects] = useState<Project[]>([])
// after
const projects = useAppSelector(state => state.projects.items)
```

---

## 16. Frontend Pages & Components

### Route Summary

| Route | Group | Description |
|---|---|---|
| `/login` | `(auth)` | Login form |
| `/register` | `(auth)` | Register form |
| `/dashboard` | `(main)` | Grid of project cards with task counts |
| `/projects/[id]` | `(main)` | Task list with filter buttons and inline status toggle |

### Page Behaviours

**`/dashboard`**
- Fetches all projects via `GET /projects`
- Shows project name, color accent, description snippet, task count badge
- "New Project" button opens a modal with `ProjectForm`
- Each card links to `/projects/[id]`
- Empty state shown if no projects

**`/projects/[id]`**
- Fetches project detail via `GET /projects/:id`
- Fetches tasks via `GET /projects/:id/tasks`
- Filter buttons: All / TODO / IN_PROGRESS / DONE
- Each task shows title, priority badge (colour-coded), due date, status toggle
- Inline status toggle cycles: TODO → IN_PROGRESS → DONE → TODO
- "Add Task" button opens modal with `TaskForm`
- 404 if project not found or not owned by user

### Reusable UI Components

All live in `frontend/src/components/ui/`.

- **`Button`** — variants: `primary`, `secondary`, `ghost`, `danger`; sizes: `sm`, `md`
- **`Input`** — label + input + error message in one component
- **`Modal`** — accessible (focus trap, Escape to close), renders children
- **`Badge`** — priority colours: LOW=green, MEDIUM=amber, HIGH=red
- **`Spinner`** — loading indicator, centered

### Priority Badge Colours (Tailwind)

```
LOW      → bg-green-100  text-green-800
MEDIUM   → bg-amber-100  text-amber-800
HIGH     → bg-red-100    text-red-800
```

### Status Toggle Cycle

```
TODO → IN_PROGRESS → DONE → TODO
```

On click, fire `PATCH /tasks/:id` with `{ status: nextStatus }`.
Optimistically update the UI, roll back on error.

---

## 17. API Response Contract

Every response body follows exactly one of these two shapes:

```typescript
// Success
{ "data": T }

// Error
{ "error": string }
```

No other top-level keys. No wrapping in `message`, `result`, `payload`, etc.

### Success Examples

```json
// POST /auth/register — 201
{
  "data": {
    "token": "eyJ...",
    "user": { "id": "clx...", "email": "user@example.com", "name": "Alice" }
  }
}

// GET /projects — 200
{
  "data": [
    { "id": "clx...", "name": "Work", "color": "#3b82f6", "_count": { "tasks": 3 } }
  ]
}
```

### HTTP Status Codes

| Situation | Status |
|---|---|
| Successful read | 200 |
| Successful creation | 201 |
| Validation error | 400 |
| Unauthenticated | 401 |
| Not found / wrong owner | 404 |
| Internal error | 500 |

---

## 18. Error Handling

### Custom Error Classes — `backend/src/utils/errors.ts`

```typescript
export class AppError extends Error {
  constructor(public message: string, public statusCode: number) {
    super(message)
    this.name = 'AppError'
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Not found') {
    super(message, 404)
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super(message, 401)
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400)
  }
}
```

### Global Error Handler — `backend/src/plugins/errorHandler.ts`

```typescript
import { FastifyError, FastifyRequest, FastifyReply } from 'fastify'
import { ZodError } from 'zod'
import { AppError } from '../utils/errors'

export function errorHandler(
  error: FastifyError | Error,
  request: FastifyRequest,
  reply: FastifyReply
) {
  if (error instanceof ZodError) {
    return reply.status(400).send({
      error: error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', '),
    })
  }
  if (error instanceof AppError) {
    return reply.status(error.statusCode).send({ error: error.message })
  }
  request.log.error(error)
  return reply.status(500).send({ error: 'Internal server error' })
}
```

Controllers wrap service calls in try/catch and re-throw or let the global
handler catch. Services throw `AppError` subclasses only.

---

## 19. Testing Strategy

### Test Runner

Vitest. Tests run against a real test database (separate `DATABASE_URL` in
test env). No mocking of Prisma.

### Test Database Setup

```env
# backend/.env.test
DATABASE_URL="postgresql://user:password@localhost:5432/todoapp_test"
JWT_SECRET="test-secret-for-vitest-only"
```

Vitest config loads `.env.test` automatically. Each test file truncates tables
in `beforeEach` via a helper.

### Test Helpers — `backend/tests/helpers/testClient.ts`

```typescript
import { buildServer } from '../../src/server'
import { prisma } from '../../src/db'
import { signToken } from '../../src/utils/jwt'

export async function buildTestApp() {
  const app = await buildServer()
  await app.ready()
  return app
}

export async function seedUser(overrides = {}) {
  return prisma.user.create({
    data: {
      email: 'test@example.com',
      passwordHash: 'hash',
      name: 'Test User',
      ...overrides,
    },
  })
}

export function makeToken(userId: string, email: string) {
  return signToken({ userId, email })
}

export async function cleanDb() {
  await prisma.task.deleteMany()
  await prisma.project.deleteMany()
  await prisma.user.deleteMany()
}
```

### What to Test

**`auth.test.ts`**
- `POST /auth/register` — creates user, returns token; rejects duplicate email;
  rejects invalid email; rejects short password
- `POST /auth/login` — returns token on valid creds; 401 on wrong password;
  401 on unknown email
- `GET /auth/me` — returns user; 401 without token; 401 with expired token

**`projects.test.ts`**
- `GET /projects` — returns only caller's projects; returns empty array when none
- `POST /projects` — creates and returns project; validates required fields
- `GET /projects/:id` — returns with task count; 404 for another user's project
- `PATCH /projects/:id` — updates fields; 404 for another user's project
- `DELETE /projects/:id` — deletes project and tasks; 404 for another user's project

**`tasks.test.ts`**
- `GET /projects/:id/tasks` — returns all tasks; filters by status; filters by priority
- `POST /projects/:id/tasks` — creates task; validates required fields
- `PATCH /tasks/:id` — updates status; 404 for another user's task
- `DELETE /tasks/:id` — deletes; 404 for another user's task

### Test File Structure

```typescript
import { describe, it, expect, beforeEach, afterAll } from 'vitest'
import { buildTestApp, seedUser, makeToken, cleanDb } from './helpers/testClient'

describe('POST /auth/register', () => {
  const app = await buildTestApp()
  beforeEach(async () => await cleanDb())
  afterAll(async () => await app.close())

  it('creates a user and returns a JWT', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: { email: 'new@example.com', password: 'password123', name: 'Alice' },
    })
    expect(res.statusCode).toBe(201)
    const body = JSON.parse(res.body)
    expect(body.data.token).toBeDefined()
    expect(body.data.user.email).toBe('new@example.com')
  })
})
```

### Vitest Config — `backend/vitest.config.ts`

```typescript
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    envFiles: ['.env.test'],
    globals: true,
    sequence: { concurrent: false },  // tests share a DB — run sequentially
  },
})
```

---

## 20. Build Order

Build strictly in this sequence. Do not skip ahead.

### Phase 1 — Database

1. Write `backend/prisma/schema.prisma` exactly as specified in §4
2. Run `npx prisma migrate dev --name init`
3. Run `npx prisma generate`
4. Write `backend/src/db.ts`

### Phase 2 — Backend Infrastructure

5. Write `backend/src/config.ts` (Zod env validation)
6. Write `backend/src/utils/password.ts`
7. Write `backend/src/utils/jwt.ts`
8. Write `backend/src/utils/errors.ts`
9. Write `backend/src/plugins/authenticate.ts`
10. Write `backend/src/plugins/errorHandler.ts`
11. Write `backend/src/server.ts` and `backend/src/index.ts`

### Phase 3 — Auth Module

12. Write `auth.schema.ts`
13. Write `auth.service.ts`
14. Write `auth.controller.ts`
15. Write `auth.routes.ts`
16. Write and pass all `auth.test.ts` tests

### Phase 4 — Projects Module

17. Write `projects.schema.ts`
18. Write `projects.service.ts` (enforce `ownerId` on every query)
19. Write `projects.controller.ts`
20. Write `projects.routes.ts`
21. Write and pass all `projects.test.ts` tests

### Phase 5 — Tasks Module

22. Write `tasks.schema.ts`
23. Write `tasks.service.ts` (enforce ownership via project join)
24. Write `tasks.controller.ts`
25. Write `tasks.routes.ts`
26. Write and pass all `tasks.test.ts` tests

### Phase 6 — Frontend Infrastructure

27. Create Next.js app, install Tailwind
28. Write `frontend/src/types/index.ts`
29. Write `frontend/src/lib/auth.ts`
30. Write `frontend/src/lib/api.ts`
31. Write all `frontend/src/components/ui/` components

### Phase 7 — Auth Pages

32. Write `(auth)/layout.tsx`
33. Write `LoginForm.tsx` and `(auth)/login/page.tsx`
34. Write `RegisterForm.tsx` and `(auth)/register/page.tsx`

### Phase 8 — Main App Pages

35. Write `(main)/layout.tsx` (auth guard + sidebar)
36. Write `useProjects.ts` hook
37. Write `ProjectCard.tsx`, `ProjectForm.tsx`, `ProjectGrid.tsx`
38. Write `(main)/dashboard/page.tsx`
39. Write `useProject.ts` and `useTasks.ts` hooks
40. Write `TaskCard.tsx`, `TaskForm.tsx`, `TaskList.tsx`, `TaskFilters.tsx`, `StatusToggle.tsx`
41. Write `(main)/projects/[id]/page.tsx`
42. Write `app/page.tsx` (redirect to `/dashboard` or `/login`)

---

## 21. Key Constraints & Rules

These rules are absolute. Never violate them.

1. **Ownership on every query.** Every project Prisma query includes
   `ownerId: userId`. Every task query joins to project with `ownerId: userId`.
   No exceptions.

2. **404 not 403 for ownership mismatches.** Never reveal that a resource
   exists. Return 404 when the authenticated user doesn't own the requested
   resource.

3. **Zod validates before any service call.** Controllers parse and validate
   request bodies/params/query with Zod. If validation fails, the service is
   never called.

4. **Services are pure business logic.** No HTTP primitives (`request`,
   `reply`) in service files. Services receive plain typed arguments and return
   plain typed results.

5. **One Prisma client.** Always import from `src/db.ts`. Never instantiate
   `new PrismaClient()` anywhere else.

6. **Response shape is always `{ data }` or `{ error }`.** No exceptions. Not
   wrapping in other keys.

7. **No features from §3 (Out of Scope).** If something in the feature list
   doesn't appear in this document, don't build it.

8. **camelCase everywhere in TypeScript/JavaScript.** The only exceptions are
   Prisma model names (PascalCase), enum values (SCREAMING_SNAKE), React
   component names (PascalCase), and env vars (SCREAMING_SNAKE).

9. **Passwords are never stored in plain text.** Always hash with bcrypt before
   saving. Never log passwords or tokens.

10. **Tests are not optional.** Every module gets tests before moving to the
    next phase. If tests fail, fix the implementation — don't skip the test.
