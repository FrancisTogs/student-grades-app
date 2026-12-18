# Student Grades CRUD Application

A full-stack web application for managing students, dynamically entered subjects, and student grades per subject. Built with **React + TypeScript (Vite)**, **NestJS + TypeScript**, **Prisma ORM**, and **PostgreSQL**, with interactive **Swagger/OpenAPI** documentation.

---

## Features

- **Landing Homepage:** Brief overview at `/` with a **Let's Go** button linking into the student roster at `/students`.
- **Student Management (CRUD):** Create, view, search, sort, filter, edit, and delete students with duplicate protection on `student_number` and `email`.
- **Sort & Filter Bar:** Search by ID, name, email, or course; filter by course or grade status (`All`, `Graded`, `Ungraded`, `85+`, `75–84`, `<75`); and sort via dropdown or clickable table column headers.
- **Dynamic Subject Entry:** Type a brand-new subject when recording a grade—the backend automatically creates it on first use (case-insensitive deduplication)—or select from existing subjects via autocomplete and quick-pick pills.
- **Grades per Subject (CRUD):** Add, inline-edit, and delete grades (validated between `0` and `100`) with optional remarks and automatic per-student and class averages.
- **Export CSV & Print Reports:** One-click CSV export (reflects active filters on `/students` and includes a summary row on `/students/:id`) and ink-friendly printable reports via `@media print`.
- **Settings Menu & Dark Mode:** Navbar **Settings** dropdown houses the **API Docs (Swagger)** link and a persistent light/dark mode toggle (`localStorage`) paired with a green-blue-red-yellow-white gradient theme.
- **Relational Integrity & Validation:** Deleting a student cascades to remove their grades; referenced subjects are protected from accidental deletion; duplicate `(student_id, subject_id)` entries are blocked. Client-side and server-side (`class-validator` / `ValidationPipe`) validation return clear `400`, `404`, and `409` responses.
- **Interactive API Docs:** Live Swagger UI served at `/api/docs`.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React, TypeScript, Vite, React Router DOM |
| **Backend** | NestJS (ESM), TypeScript, `class-validator`, `class-transformer`, `@nestjs/swagger` |
| **ORM** | Prisma ORM v6 |
| **Database** | PostgreSQL |

---

## Project Structure

```text
student-grades-app/
├── backend/
│   ├── prisma/
│   │   ├── migrations/        # Prisma SQL migrations
│   │   ├── schema.prisma      # 3-table relational schema
│   │   └── seed.ts            # Idempotent sample data seeder
│   ├── src/
│   │   ├── grades/            # Grades controller, service, module, DTOs
│   │   ├── prisma/            # Global PrismaService & module
│   │   ├── students/          # Students controller, service, module, DTOs
│   │   ├── subjects/          # Subjects controller, service, module
│   │   ├── app.module.ts
│   │   └── main.ts            # Global prefix, CORS, ValidationPipe, Swagger
│   ├── prisma.config.ts       # Prisma CLI & seed configuration
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/client.ts      # Typed fetch client & ApiError wrapper
│   │   ├── components/        # StudentFormModal (Add/Edit)
│   │   ├── pages/             # HomePage, StudentsListPage, StudentDetailPage
│   │   ├── types/index.ts     # Shared TypeScript interfaces
│   │   ├── utils/export.ts    # RFC-4180 CSV export helper
│   │   ├── App.tsx            # Routes, navbar, Settings menu & dark mode
│   │   ├── index.css          # Gradient theme, dark mode & print styles
│   │   └── main.tsx
│   └── .env.example
├── .gitignore
└── README.md
```

---

## Database Schema

Three normalized PostgreSQL tables defined in `backend/prisma/schema.prisma`:

- **`students`**
  - `id` (PK, serial int)
  - `student_number` (unique, string)
  - `first_name` (string)
  - `last_name` (string)
  - `email` (unique, string)
  - `course` (nullable string)
  - `created_at`, `updated_at` (timestamps)
- **`subjects`**
  - `id` (PK, serial int)
  - `name` (unique, string)
  - `created_at` (timestamp)
- **`grades`**
  - `id` (PK, serial int)
  - `student_id` (FK -> `students.id`, `ON DELETE CASCADE`)
  - `subject_id` (FK -> `subjects.id`, `ON DELETE RESTRICT`)
  - `score` (float, validated `0–100` in API and UI)
  - `remarks` (nullable string)
  - `created_at`, `updated_at` (timestamps)
  - Unique composite constraint on `(student_id, subject_id)`

---

## Local Setup & Installation

### Prerequisites

- **Node.js** v20+ (developed and tested with `v24.19.0`)
- **npm** v10+ (developed and tested with `12.0.2` — see the Prisma `install-scripts` note below)
- **PostgreSQL** 15+ (developed and tested with `PostgreSQL 19`, running on port `5432`) — or Docker
- **Git**

### 1. Clone the repository

```bash
git clone [https://github.com/FrancisTogs/student-grades-app.git](https://github.com/FrancisTogs/student-grades-app.git)
cd student-grades-app
```

### 2. Create the PostgreSQL database

Using `psql` (or pgAdmin):

```sql
CREATE DATABASE student_grades;
```

> **Windows tip:** If `psql` is not on your `PATH`, open **SQL Shell (psql) press Enter to accept each default (localhost, postgres, 5432, postgres)** or **pgAdmin** from the Start menu and run the `CREATE DATABASE student_grades;` command there.

*(Optional Docker alternative — only use port `5432` if local PostgreSQL isn't already running on it, otherwise change `-p 5432:5432` to `-p 5433:5432` and update the port in `backend/.env`:)*

```bash
docker run --name student_grades_db -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=admin -e POSTGRES_DB=student_grades -p 5432:5432 -d postgres:16-alpine
```

### 3. Configure and run the Backend

```bash
cd backend
npm install
```

> **Note for npm v12 users:** If npm blocks Prisma install scripts, approve and rebuild them:
> ```bash
> npm install-scripts approve @prisma/client prisma @prisma/engines
> npm rebuild @prisma/client prisma @prisma/engines
> ```

Copy the example environment file and update `DATABASE_URL` with your local PostgreSQL credentials:

```bash
# macOS / Linux
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

`backend/.env` example:

```env
DATABASE_URL="postgresql://postgres:YOUR_POSTGRES_PASSWORD@localhost:5432/student_grades?schema=public"
PORT=3000
FRONTEND_URL="http://localhost:5173"
```

Run database migrations to create the tables and seed sample data (4 students, 5 subjects, 8 grades):

```bash
npx prisma migrate dev
npx prisma db seed
```

Start the backend server:

```bash
npm run start:dev
```

- API base URL: `http://localhost:3000/api` (port `3000`)
- Swagger docs: `http://localhost:3000/api/docs`

### 4. Configure and run the Frontend

Open a second terminal:

```bash
cd frontend
npm install

# macOS / Linux
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

`frontend/.env` example:

```env
VITE_API_URL=http://localhost:3000/api
```

Start the Vite dev server:

```bash
npm run dev
```

- Frontend URL: `http://localhost:5173` (port `5173`)

---

## Production Build

Verify both apps build cleanly:

```bash
# Backend
cd backend && npm run build

# Frontend
cd ../frontend && npm run build
```

---

## API Endpoints

Interactive documentation and request/response schemas are available at **`http://localhost:3000/api/docs`**.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api` | Basic API health/greeting response |
| `GET` | `/api/students` | List all students with `gradeCount` and `averageScore` |
| `GET` | `/api/students/:id` | Get a single student with all grades and subject details |
| `POST` | `/api/students` | Create a new student (`409` on duplicate student number/email) |
| `PATCH` | `/api/students/:id` | Update an existing student (`404` / `409` handled) |
| `DELETE` | `/api/students/:id` | Delete a student and cascade-delete their grades |
| `GET` | `/api/subjects` | List all subjects with grade counts (for autocomplete) |
| `POST` | `/api/students/:studentId/grades` | Add a grade; auto-creates subject if new (`409` if duplicate for student) |
| `PATCH` | `/api/students/:studentId/grades/:gradeId` | Update a grade's score (`0–100`) or remarks |
| `DELETE` | `/api/students/:studentId/grades/:gradeId` | Remove a grade entry from a student |

---

## Design Choices & Future Improvements

### Database & API Design Choices
- **Three-table normalized schema (`students`, `subjects`, `grades`):** Keeps student records, dynamically entered subjects, and per-subject grades cleanly decoupled. `ON DELETE CASCADE` on `student_id` ensures deleting a student cleans up their grades; `ON DELETE RESTRICT` on `subject_id` prevents accidental deletion of referenced subjects; and a composite unique constraint on `(student_id, subject_id)` prevents duplicate subject grades per student.
- **Dynamic, case-insensitive subjects:** Subjects are never hard-coded. `SubjectsService` trims whitespace and checks existing entries case-insensitively before inserting, so `"operating systems"` reuses `"Operating Systems"`, while `GET /api/subjects` feeds autocomplete suggestions and quick-pick pills in the UI.
- **Modular NestJS + Prisma architecture:** Splitting `students`, `subjects`, and `grades` into separate modules with dedicated DTOs and a global `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, `transform`) keeps validation, HTTP error codes (`400`, `404`, `409`), and Swagger documentation consistent.
- **Resource-nested REST routes & frontend extras:** Grade endpoints are nested under `/api/students/:studentId/grades` to mirror ownership. The React frontend adds client-side sorting/filtering, CSV exports, printable grade sheets (`@media print`), and persistent dark mode without introducing extra backend dependencies.

### What I Would Improve With More Time
- **Database-level constraints:** Add a PostgreSQL `CHECK (score >= 0 AND score <= 100)` constraint and a case-insensitive unique index on `LOWER(name)` for `subjects` (or `CITEXT`) so integrity holds even on direct SQL writes.
- **Automated testing:** Add Jest unit/integration tests for NestJS services/controllers and Vitest or Playwright tests covering core CRUD flows.
- **Docker Compose & CI:** Add a `docker-compose.yml` for one-command Postgres + backend + frontend startup and a GitHub Actions workflow to verify build and tests on push.
- **Full subject management & richer Swagger schemas:** Add endpoints to rename, merge, or delete unreferenced subjects; support clearing an optional `course` field back to `null` when editing a student; and add explicit response DTO schemas (`@ApiOkResponse` / `@ApiCreatedResponse`), `400` decorators on `DELETE` routes, and `@ApiOperation` metadata on `GET /api`.
- **Pagination & UX polish:** Add server-side pagination for larger rosters, replace native `window.confirm()` dialogs with an in-app confirmation modal, and add auto-dismissing toast notifications.

---

## Seeded Sample Data

Running `npx prisma db seed` inserts (idempotently via `upsert`):

- **4 Students:** Andrea Reyes (`2026-00101`), Marco Santos (`2026-00102`), Clarissa Lim (`2026-00103`), Rafael Mendoza (`2026-00104`, intentionally ungraded to test empty states)
- **5 Subjects:** Data Structures & Algorithms, Database Management Systems, Web Application Development, Operating Systems, Software Engineering
- **8 Grades** across the first 3 students

---

## Edge Cases Handled

- Empty or whitespace-only inputs trimmed and rejected with `400 Bad Request`
- Unknown/extra JSON properties rejected (`forbidNonWhitelisted: true`)
- Invalid email format or out-of-range scores (`< 0` or `> 100`) blocked on frontend and backend
- Case-insensitive duplicate subject prevention (e.g., `"operating systems"` reuses `"Operating Systems"`)
- Duplicate student number, email, or `(student_id, subject_id)` grade returns `409 Conflict` with clear messages
- Invalid route ID format (`/students/abc`) handled cleanly with `400` / error state
- Non-existent student or grade ID returns `404 Not Found` with friendly UI fallback