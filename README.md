# Task Management UI

React frontend for the Task Management app: sign in, manage projects, and manage their tasks on a Kanban board or in a list,
with separate dashboards for members and admins.
Built with **React 19, TypeScript, Vite and React Router**, in a soft neumorphic style.

It talks to the backend API in the separate repository `task_management_service`, so start that first.

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [Demo logins](#demo-logins)
- [Pages and routes](#pages-and-routes)
- [How it works](#how-it-works)
- [Project structure](#project-structure)
- [Design decisions](#design-decisions)
- [Assumptions](#assumptions)
- [What I would add next](#what-i-would-add-next)

## Features

- **Login and sign-up** with validation on every field, a show / hide password button, and "Keep me signed in".
- **Roles:** members and admins each get their own pages under `/member/...` and `/admin/...`; a person who opens the other role's page is sent to their own.
- **Dashboards:**
  - **Member:** stat cards (total, completed, pending, overdue, projects), 14-day activity chart, calendar of deadlines, status donut, overdue list, per-project progress.
  - **Admin:** the same across all projects, plus user counts and a team workload table.
- **Projects:** table or grid view, search by name, pagination, create / edit in a side drawer, delete with confirmation.
- **Tasks of a project:** Kanban board with **drag and drop** between To Do, In Progress and Done, or a list view.
- **All tasks:** one page with every task from all of the user's projects (all projects for admins), filterable by project.
- **Filters on task pages:** status, priority, due date range, search by title, pagination with 5 / 10 / 20 / 50 per page.
- **Task form** in a side drawer: title, description, status, priority, due date (and the project, on the all-tasks page).
- **Loading and error states** on every page: spinners, empty states, error messages with a Retry button.
- **Session handling:**
  - a live "Session left" countdown in the header;
  - automatic logout when the token expires, or when the API answers 401;
  - the login page then says the session expired, and after signing in you return to the page you were on.
- **Layout:** collapsible sidebar (click the logo; the choice is remembered), and on mobile a slide-in menu.

## Tech stack

| Area | Choice |
| --- | --- |
| UI | React 19, TypeScript |
| Build / dev server | Vite |
| Routing | React Router 7 (`createBrowserRouter`) |
| HTTP | axios (one shared instance with interceptors) |
| Styling | Plain CSS with custom properties (no UI library) |
| Charts and icons | Hand-written SVG components (no chart or icon library) |
| Lint | oxlint |

## Getting started

### Prerequisites

- Node.js 20 or newer and npm
- The backend API running (by default on `http://localhost:4000`). See the `task_management_service` README.

### 1. Install

```bash
git clone https://github.com/sanjusk45/task_management_ui.git
cd task_management_ui
npm install
```

### 2. Configure

```bash
cp .env.example .env          # Windows PowerShell: Copy-Item .env.example .env
```

Set `VITE_API_URL` to your backend's address (see below). The app stops with a clear message if it is missing.

The backend's `CORS_ORIGIN` must match the address the UI runs on (`http://localhost:5173` by default).

### 3. Run

```bash
npm run dev       # http://localhost:5173
```

### Production build

```bash
npm run build     # type-checks, then builds into dist/
npm run preview   # serves dist/ locally to try the build
```

### With Docker

The easiest way to run everything (PostgreSQL, API and this UI) is the Docker Compose setup in the
`task_management_service` repository: clone both repositories side by side and run `docker compose up --build` there.
The app is then at http://localhost:8080.

This repo's `Dockerfile` builds the app with Node, then serves it with nginx (`docker/nginx.conf`):
- the API address is baked in at build time with the `VITE_API_URL` build argument (default `/api`);
- nginx forwards `/api` to the `api` container, so the browser only ever talks to one address;
- every other path loads `index.html`, so links like `/member/tasks` work on refresh.

### Hosting the build yourself

`dist/` is a static site. Any static host works, as long as it sends unknown paths to `index.html`
(the app uses browser routing, so a page like `/member/tasks` must load `index.html`).

## Environment variables

| Variable | Required | Example | Purpose |
| --- | --- | --- | --- |
| `VITE_API_URL` | **yes** | `http://localhost:4000/api` | Base URL of the backend API, including `/api`. |

The backend address is only set here; it is not written anywhere in the code.
Vite reads `.env` when the dev server starts, so restart `npm run dev` after changing it.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload. |
| `npm run build` | Type-check (`tsc -b`) and build for production into `dist/`. |
| `npm run preview` | Serve the production build locally. |
| `npm run lint` | Lint with oxlint. |

## Demo logins

Created by the backend's `npm run db:seed`:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `ADMIN_EMAIL` from the backend `.env` (`admin@example.com` in its example) | `ADMIN_PASSWORD` from the backend `.env` |
| Member | `alice@example.com` | `SEED_USER_PASSWORD` from the backend `.env` (`Password123` in its example) |
| Member | `bob@example.com` | same as above |

Or create a new account on the sign-up page; new accounts are members.

## Pages and routes

| Path | Page | Who |
| --- | --- | --- |
| `/login`, `/signup` | Login and sign-up | signed-out people only |
| `/member/dashboard` · `/admin/dashboard` | Dashboard | that role |
| `/member/projects` · `/admin/projects` | Projects (`?search=` and `?new=1` work in the URL) | that role |
| `/member/projects/:projectId` · `/admin/projects/:projectId` | Tasks of one project | that role |
| `/member/tasks` · `/admin/tasks` | All tasks across projects | that role |
| `/` | Sends you to your dashboard, or to the login page | anyone |

## How it works

- **API calls** go through one axios instance (`src/lib/apiClient.ts`):
  - A request interceptor adds `Authorization: Bearer <token>`.
  - A response interceptor turns every failure into an `ApiError` with the backend's message, its HTTP status and the field details.
  - If the server can't be reached, the message says so.
- **The token** is kept in `localStorage` when "Keep me signed in" is ticked, otherwise in `sessionStorage` (gone when the browser closes).
- **Session expiry:**
  - `AuthProvider` reads the token's expiry time and logs out at that moment.
  - `useApiError` logs out on any 401 as well.
  - The route guards then redirect to `/login`, passing the page you were on so you come back to it.
- **Route guards** (`src/routes/guards.tsx`):
  - `RequireRole` protects each role's pages.
  - `PublicOnly` keeps signed-in people away from login and sign-up.
  - `HomeRedirect` picks the right start page.
- **Drag and drop** uses the browser's native drag events:
  - The card moves straight away, then the change is saved.
  - If saving fails, the card goes back and an error is shown.
  - The board has a hidden status picker for each card, so moving a task also works from the keyboard and screen readers.
- **Stale responses are ignored:** each list keeps a key of its filters, so a slow older response can't overwrite a newer one.

## Project structure

```
src/
  main.tsx, App.tsx       entry point and providers
  routes/                 the router and the route guards
  page/                   one folder per screen (default exports, re-exported from page/index.ts)
    auth/                 LoginPage, SignupPage, AuthLayout
    member/, admin/       DashboardPage for each role
    projects/             ProjectsPage, ProjectForm
    tasks/                TasksPage (one project or all tasks), TaskForm
  features/               API calls only: auth.ts, projects.ts, tasks.ts, dashboard.ts
  types/                  TypeScript shapes: user, project, task, dashboard, common
  components/
    ui/                   Icon, Badge, Avatar, Modal, Drawer, Pagination, StatCard, feedback states…
    charts/               AreaChart, DonutChart (SVG)
    dashboard/            dashboard panels shared by both dashboards
    layout/               AppLayout, Sidebar, SessionTimer
  context/                AuthProvider and the auth context
  hooks/                  useAuth, useApiError, useLoader, useDebouncedValue
  lib/                    the axios client and token storage
  config/                 constants (status / priority labels) and API_URL from .env
  utils/                  formatting, error helpers, role paths
  index.css               the whole theme
Dockerfile                build with Node, serve with nginx
docker/nginx.conf         nginx: static files, browser routing, /api forwarding
```

Every folder has an `index.ts` that re-exports its contents, and `@/` points to `src/`. So imports look like
`import { taskApi } from '@/features'` and `import type { Task } from '@/types'`.

**`features/` vs `types/`:** `features/` is code that runs (functions that call the API); `types/` only describes the shape of the data
for TypeScript and disappears from the build. `features/` uses `types/` to say what each call sends and returns.

## Design decisions

- **No UI or chart library.** The neumorphic look, the charts and the icons are plain CSS and SVG. That keeps the bundle small and the style consistent.
- **Separate admin and member areas** with their own URLs and dashboards, matching the two backend dashboard endpoints.
- **Side drawers for forms.** You can still see the page you are working on while creating or editing.
- **One tasks page for two jobs.** The same page shows one project's tasks or all tasks, so filters, board, list and form behave the same everywhere.
- **Validation in two places.** Forms check input before sending (instant feedback); the backend checks again, and its messages are shown as they are.
- **Debounced search** waits briefly while you type before calling the API.

## Assumptions

- The backend follows the API in the `task_management_service` README (error shape `{ error: { message, details } }`, list shape `{ data, meta }`).
- Due dates are picked as whole days; a "Due to" filter includes the whole of that day.
- A member works only with their own projects; an admin can open every project from the admin area.

## What I would add next

- Assigning tasks to members from the task form, and a "My tasks" page for assigned work.
- Unit tests for the hooks and components (Vitest + Testing Library) and a few end-to-end tests (Playwright).
- A warning a few minutes before the session ends, with a button to stay signed in (needs refresh tokens on the backend).
- Dark mode, using the existing CSS variables.
