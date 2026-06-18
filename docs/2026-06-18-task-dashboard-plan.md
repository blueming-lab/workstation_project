# Project Task Dashboard Plan

Date: 2026-06-18
Repo: workstation_project
Branch: main
Mode: office-hours -> plan-eng-review

## Product Summary

We will evolve the current project into an internal task management tool whose
first useful wedge is a dashboard for practitioners.

Primary user:
- Practitioners

Primary job to be done:
- Check project tasks that are due within 3 days

First-screen priority:
- Show incomplete tasks only
- Sort by priority first

User-provided business rules:
- Task statuses: `IN_PROGRESS`, `DONE`, `IN_REVIEW`, `DELAYED`
- Delayed means: due date passed and the task is not complete
- Priority levels: `HIGH`, `MEDIUM`, `LOW`

## Opinionated Recommendation

Do not persist `DELAYED` as a stored status in the database for MVP.

Recommended model:
- Persist only `IN_PROGRESS`, `IN_REVIEW`, `DONE`
- Compute `DELAYED` at read time when `dueDate < now && status != DONE`

Why:
- A stored `DELAYED` status creates two sources of truth: the explicit status
  field and the due-date rule.
- A computed delayed state is simpler, easier to test, and prevents stale data
  when due dates change.

## What Already Exists

Current code already gives us a good starting point:
- Auth flow exists with sign-in and sign-up
- Protected routing already exists for `/dashboard`
- Prisma + SQLite are already configured
- There is already a dashboard route we can upgrade instead of creating a new app

Key existing files:
- [src/app/(protected)/dashboard/page.tsx](</D:/HHLEE/차세대개발파이프라인/workstation_project/src/app/(protected)/dashboard/page.tsx>)
- [src/app/(protected)/layout.tsx](</D:/HHLEE/차세대개발파이프라인/workstation_project/src/app/(protected)/layout.tsx>)
- [src/lib/auth.ts](</D:/HHLEE/차세대개발파이프라인/workstation_project/src/lib/auth.ts>)
- [prisma/schema.prisma](</D:/HHLEE/차세대개발파이프라인/workstation_project/prisma/schema.prisma>)

## Scope Challenge

### Minimum useful scope

The smallest clean MVP is:
1. Add project and task models
2. Seed a few projects and tasks
3. Replace the current dashboard placeholder with a due-soon task board
4. Show only the signed-in user's incomplete tasks due within 3 days
5. Sort by priority, then due date
6. Show derived display status including delayed

### Ruthless exclusions

Not in MVP:
- Kanban drag and drop
- Team-wide reporting views
- Task comments
- File attachments
- Notifications
- Audit trail
- Per-project role matrix
- Task creation/edit screens beyond basic seed or minimal forms

### Complexity check

If we keep the MVP tight, this should stay around 7-8 touched files:
- Prisma schema
- Prisma migration
- Seed script
- Dashboard page
- One dashboard/task query module
- One dashboard UI component
- One or two tests

This is the right size. If we add task CRUD, filters, project admin, and shared
views now, the plan becomes overbuilt for the stated goal.

## Proposed Data Model

```txt
User
  id
  email
  name
  role

Project
  id
  name
  createdAt
  updatedAt

Task
  id
  title
  status         -> IN_PROGRESS | IN_REVIEW | DONE
  priority       -> HIGH | MEDIUM | LOW
  dueDate
  projectId      -> Project
  assigneeId     -> User
  createdAt
  updatedAt
```

Recommended Prisma relationships:
- `Project` has many `Task`
- `User` has many assigned `Task`
- `Task` belongs to one `Project`
- `Task` belongs to one `User` as assignee

Recommended indexes:
- `Task(assigneeId, dueDate)`
- `Task(projectId)`
- `Task(status)`

## Derived Status Model

Display status should be computed like this:

```txt
if status == DONE -> DONE
else if dueDate < now -> DELAYED
else if status == IN_REVIEW -> IN_REVIEW
else -> IN_PROGRESS
```

This preserves business meaning:
- Workflow state stays explicit
- Delay state stays rule-driven

## Dashboard Query Design

Recommended first query for the signed-in user:

```txt
where:
  assigneeId = session.user.id
  dueDate <= today + 3 days
  status != DONE

orderBy:
  priority desc
  dueDate asc
  project.name asc
```

Recommended fields in the first card/table row:
- Task title
- Project name
- Priority
- Due date
- Display status

## UI Recommendation

Do not build a big management suite first.

Recommended `/dashboard` layout:
1. Top summary strip
2. "Due within 3 days" primary section
3. Optional small counters for `IN_PROGRESS`, `IN_REVIEW`, `DELAYED`

Suggested flow:
- User lands on `/dashboard`
- Immediately sees incomplete due-soon tasks
- Can scan highest priority work first

For MVP, a table or grouped list is enough. No charts needed yet.

## Failure Modes To Design For

1. Empty state
- User has no due-soon tasks
- Show a clear calm empty state, not a blank table

2. Stale overdue logic
- If delayed is stored instead of computed, the UI will drift from the actual rule
- Avoid by computing delayed status

3. Missing due dates
- MVP should require `dueDate`
- Nullable due dates complicate the core dashboard logic too early

4. Cross-user leakage
- Dashboard query must always filter by signed-in user for this first version

5. Priority ambiguity
- Store enum values, not free text
- Avoid sorting bugs caused by string labels

## Architecture Review

### Finding 1

`[P1] (confidence: 9/10) [prisma/schema.prisma] — Storing DELAYED as a regular persisted status would duplicate the overdue rule and create data drift.`

Evidence:
- Current schema has no task model yet, so we can still choose the clean shape now.
- User rule is explicit: delayed means `due date passed + not complete`.

Recommendation:
- Persist `IN_PROGRESS`, `IN_REVIEW`, `DONE`
- Compute delayed in a query mapper or dashboard presenter

### Finding 2

`[P1] (confidence: 8/10) [src/app/(protected)/dashboard/page.tsx] — The current dashboard is only a placeholder, so the domain query should live outside the page component from day one.`

Evidence:
- The file currently renders only:
- `Welcome, {session?.user?.name ?? session?.user?.email}`

Recommendation:
- Keep the page as a thin server component
- Move query + mapping into a small server-side module such as
  `src/features/tasks/get-dashboard-tasks.ts`

### Finding 3

`[P2] (confidence: 8/10) [src/lib/auth.ts] — The dashboard will depend on stable user identity, so task queries should rely on user id from session, not email.`

Evidence:
- `authorize` returns `{ id: user.id, email: user.email, name: user.name, role: user.role }`

Recommendation:
- Make sure session typing and query code use `user.id`
- Avoid coupling dashboard filters to mutable email

## Code Quality Review

### Finding 1

`[P1] (confidence: 8/10) [src/app/(protected)/dashboard/page.tsx] — Mixing auth, query logic, overdue rules, and rendering in one page file will become brittle immediately.`

Recommendation:
- Split into:
- page server component
- query function
- display-status helper
- presentational dashboard component

### Finding 2

`[P2] (confidence: 8/10) [project structure] — The empty [src/features/.gitkeep](</D:/HHLEE/차세대개발파이프라인/workstation_project/src/features/.gitkeep>) is a good signal to start a feature-oriented slice instead of spreading task logic across app/lib/components.`

Recommendation:
- Put new task domain code under `src/features/tasks/`

### Finding 3

`[P2] (confidence: 7/10) [task model design] — Reusing one status field for both workflow and reporting semantics is under-engineered for the business rule already chosen.`

Recommendation:
- Treat workflow state and delayed display state separately

## Test Review

### Coverage diagram

```txt
CODE PATHS
[+] dashboard task query
  ├── fetch signed-in user's tasks due within 3 days
  │   ├── [GAP] returns only assigned tasks
  │   ├── [GAP] excludes DONE tasks
  │   ├── [GAP] excludes tasks due after 3 days
  │   └── [GAP] sorts HIGH -> MEDIUM -> LOW, then dueDate
  ├── derive display status
  │   ├── [GAP] DONE -> DONE
  │   ├── [GAP] overdue + not done -> DELAYED
  │   ├── [GAP] IN_REVIEW future due date -> IN_REVIEW
  │   └── [GAP] IN_PROGRESS future due date -> IN_PROGRESS
  └── render dashboard states
      ├── [GAP] non-empty task list
      └── [GAP] empty state

USER FLOWS
[+] practitioner dashboard
  ├── [GAP] sign in -> land on dashboard -> see due-soon tasks
  ├── [GAP] sign in -> no due-soon tasks -> see empty state
  └── [GAP] overdue unfinished task appears as DELAYED

COVERAGE: 0/11 paths tested (0%)
QUALITY: no task-dashboard tests yet
```

### Required tests

1. Unit test for display status helper
- Asserts delayed is derived only from due date and non-done status

2. Unit or integration test for dashboard query
- Returns only current user's tasks
- Filters to due within 3 days
- Excludes done tasks
- Applies priority ordering correctly

3. Server component test or integration test for dashboard
- Renders task rows for populated data
- Renders empty state when no matching tasks exist

4. Regression test for overdue rule
- Changing due date from future to past should change display to delayed without
  any status mutation

## Performance Review

### Finding 1

`[P2] (confidence: 7/10) [future Prisma task query] — Sorting by priority plus due date can become awkward if priority is stored as plain localized text.`

Recommendation:
- Use enum values and map them intentionally in query/order logic

### Finding 2

`[P2] (confidence: 7/10) [future Prisma task query] — The dashboard will run on every page load, so assignee and due-date indexes should be part of the first schema version, not a later optimization.`

Recommendation:
- Add Prisma indexes in the initial migration

## Recommended Implementation Plan

1. Extend Prisma schema with `Project`, `Task`, `TaskStatus`, and `TaskPriority`
2. Keep delayed as derived display state only
3. Add seed data for one admin user, sample projects, and assigned tasks
4. Create `src/features/tasks/` with:
- query function
- display-status helper
- dashboard presenter/component
5. Upgrade `/dashboard` to show incomplete due-soon tasks for the signed-in user
6. Add focused tests for filters, ordering, derived delayed logic, and empty state

## Suggested File Shape

```txt
src/
  app/
    (protected)/
      dashboard/
        page.tsx
  features/
    tasks/
      get-dashboard-tasks.ts
      task-status.ts
      components/
        task-dashboard.tsx
      __tests__/
        get-dashboard-tasks.test.ts
        task-status.test.ts
```

## Not In Scope

- Full task CRUD workflow
- Manager dashboard
- Shared team dashboard
- Notifications and reminders
- Project settings
- Role-based per-project permissions
- Reporting charts

## Final Verdict

Status: DONE_WITH_CONCERNS

Reason:
- The direction is good and matches the current codebase well.
- The only architecture call I feel strongly about is not storing `DELAYED` as a
  persisted status.

Concerns to carry into implementation:
- If you add CRUD too early, scope will sprawl
- If you store delayed as a normal status, reporting logic will become fragile
- If you put dashboard logic directly in the page file, tests will get harder fast

Recommended next build step:
- Implement the minimal dashboard slice first, not the whole task system
