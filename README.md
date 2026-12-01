# EduTech — premium online study platform

EduTech is an online learning platform with free and premium memberships.

- Students register with their personal details and are issued a unique **six-digit student number starting at 400000**.
- **Free members** can study **one** course from the free collection. They can switch it once every 30 days.
- **Premium members**, upgraded by an administrator, can access **every** course.
- Administrators manage students, Premium requests, categories, courses, modules and lessons from a built-in dashboard.

Built with **Next.js 16** (App Router, React 19, TypeScript), **Tailwind CSS v4**, **Prisma 7** and **PostgreSQL**.

---

## Quick start: run it on your computer

You need **Node.js 20.9+** (`node -v`) and **one** of these:
- **Docker Desktop** (Option A), or
- a local **PostgreSQL** (Option B).

### Option A: Docker (recommended)

```bash
git clone https://github.com/mertcanozkan/edutech.git
cd edutech
git checkout claude/exciting-dirac-vdw94w   # until PR #1 is merged
npm install
npm run db:up      # starts PostgreSQL 16 in Docker (Docker Desktop must be running)
npm run setup      # creates .env, applies migrations, loads demo data
npm run dev        # then open http://localhost:3000
```

Stop the database with `npm run db:down`. Your data is kept in a Docker volume. To wipe it and start again, run `docker compose down -v`, then `npm run db:up` and `npm run setup`.

### Option B: a local PostgreSQL install

1. Install PostgreSQL 16:
   - **Windows:** the [EnterpriseDB installer](https://www.postgresql.org/download/windows/), which includes psql and pgAdmin.
   - **macOS:** [Postgres.app](https://postgresapp.com/) or `brew install postgresql@16 && brew services start postgresql@16`.
2. Create the user and databases. Open **psql** as the `postgres` superuser (on Windows, use "SQL Shell (psql)" from the Start menu) and run:

   ```sql
   CREATE ROLE edutech WITH LOGIN PASSWORD 'edutech' CREATEDB;
   CREATE DATABASE edutech OWNER edutech;
   CREATE DATABASE edutech_test OWNER edutech;
   ```

3. Then, in the project folder:

   ```bash
   npm install
   npm run setup
   npm run dev        # open http://localhost:3000
   ```

> Use **either** Docker **or** a local PostgreSQL, not both at once, because both want port 5432. If you change the user, password or port, edit `DATABASE_URL` in `.env`.

### Demo accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@edutech.local` | `ChangeMe-Admin-2026!` |
| Free student (#400000) | `free@edutech.local` | `Student-Demo-2026!` |
| Premium student (#400001) | `premium@edutech.local` | `Student-Demo-2026!` |

> Change these passwords (`SEED_*` in `.env`), or don't seed demo users, in any shared environment. For production, create an administrator with `npm run create-admin -- you@example.com "a-long-password"`.

### What to try

1. **Register** using **Start free**. Complete the four steps and see your new **student number** (400002 onwards) on the welcome page.
2. **Pick a free course** (e.g. *HTML & CSS Foundations*), open a lesson and click **Complete & continue**. Watch your progress grow on the dashboard.
3. **Try a Premium course**: the lessons are locked, but its free preview still plays.
4. **Open a second free course**: you'll see the date you can next switch (every 30 days).
5. **Request Premium** from **Account → Membership**.
6. Sign in as the **admin** and go to **Premium requests**. Approve the request, then sign back in as the student: every course is now unlocked.
7. In **/admin**, **build a course**: add a category, a course, modules and lessons (try the Markdown preview), publish it, and find it in the catalogue.
8. Toggle **dark mode** (the monitor/sun/moon icon), open the **Courses** mega-menu, and narrow the window to try the mobile menu.

### Troubleshooting

| Problem | Fix |
|---|---|
| `npm run setup` says it can't connect | Start Docker Desktop and run `npm run db:up`, or start your local PostgreSQL and check the Option B steps |
| Port 5432 already in use | Another PostgreSQL is running. Stop it, or change the left-hand port in `docker-compose.yml` (e.g. `"5433:5432"`) and in `DATABASE_URL` in `.env` |
| Port 3000 already in use | `npm run dev -- -p 3001`, then open http://localhost:3001 |
| Want a clean slate | `docker compose down -v && npm run db:up && npm run setup` |
| Password-reset emails | Without SMTP settings they're printed in the terminal running `npm run dev`. Copy the link from there |

---

## Features

### For students
- **4-step registration**: account, personal details, address, then review & consent. It has accessible validation and a GOV.UK-style error summary.
- **Automatic student number**: issued by a PostgreSQL sequence (400000–999999) and shown on a digital student ID card.
- **Course catalogue** with search, category, level and free/premium filters, category pages and course pages that show the full curriculum.
- **Free-course rules**: free members pick one free course. They can switch after a cooldown (default 30 days); switching removes access to the old course, but progress is kept.
- **Lesson player**: curriculum sidebar, video embeds (privacy-enhanced YouTube or Vimeo), Markdown content, *Complete & continue*, and progress tracking.
- **Dashboard and account**: continue learning, progress, free-course status, profile editing, password change and Premium requests.
- **Preview lessons** that anyone can watch.

### For administrators (`/admin`)
- Overview statistics, recent registrations and pending requests.
- **Students**: search by name, email, postcode or student number. Grant or revoke Premium (with an optional expiry date and internal note), reset the free-course cooldown, and view the membership audit history.
- **Premium requests**: approve (grants Premium) or decline with a note.
- **Categories**: create, edit and delete; choose an icon and sort order.
- **Courses**: create, edit, publish/unpublish, free/premium, featured.
- **Curriculum builder**: modules and lessons with up/down reordering, and a Markdown editor with live preview.

### Design & accessibility
- Premium "Midnight" theme (indigo–violet brand and a gold Premium accent) with light and dark modes, and no theme flash on load.
- Sticky glass navigation with an accessible **Courses mega-menu**, search, user menu and a mobile drawer.
- Built to **WCAG 2.2 AA**:
  - skip link, landmarks and visible focus rings;
  - keyboard-operable menus;
  - labelled fields and error summaries;
  - reduced-motion support;
  - contrast checked automatically with axe in both themes.
- Self-hosted fonts (Inter and Plus Jakarta Sans) via Fontsource, so there are no third-party font requests.

---

## Configuration

### Environment variables

| Name | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `DATABASE_URL_TEST` | Separate database for integration tests (its name must end in `_test`) |
| `APP_URL` | Public base URL, used in password-reset emails |
| `FREE_COURSE_SWITCH_COOLDOWN_DAYS` | Days between free-course switches (default `30`) |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_DEMO_PASSWORD` | Seed accounts |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM` | Optional SMTP; without `SMTP_HOST`, emails are printed to the server console |

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` / `build` / `start` | Develop, build and run |
| `npm run setup` | First-time setup: `.env`, migrations and demo data (safe to re-run) |
| `npm run db:up` / `db:down` | Start or stop the Docker PostgreSQL |
| `npm run lint` / `typecheck` | ESLint and TypeScript checks |
| `npm run db:migrate` | Create/apply migrations in development |
| `npm run db:deploy` | Apply migrations in production |
| `npm run db:seed` | Seed demo data (idempotent) |
| `npm run create-admin -- <email> "<password>"` | Create or promote an administrator |
| `npm test` | Unit and integration tests (Vitest) |
| `npm run test:unit` / `test:integration` | Run one Vitest project |
| `npm run test:e2e` | Playwright end-to-end and axe accessibility tests (needs a seeded database) |

---

## Architecture

```
prisma/                 schema, migrations (incl. student-number sequence), seed
src/proxy.ts            optimistic route protection and sliding session cookie (Next 16 "proxy")
src/app/
  (site)/               public site, dashboard, account (header + footer layout)
  (auth)/               register, login, password reset (split-screen layout)
  (learn)/              focused lesson player
  admin/                admin dashboard (role-guarded layout)
src/actions/            Server Actions: auth, account, learning, admin
src/server/             server-only data access and services
src/lib/
  access.ts             course access policy (pure, unit tested)
  free-course.ts        free-course pick/switch rules (pure, unit tested)
  auth/                 Argon2id passwords, sessions, Data Access Layer
  validation/           zod schemas shared by client and server
src/components/         UI kit, layout, marketing, courses, learning, admin
tests/                  unit, integration (real PostgreSQL) and e2e (Playwright + axe)
```

### Key decisions
- **Student numbers come from the database.** `Student.studentNumber` is a `SERIAL` whose sequence is configured in the initial migration (`MINVALUE 400000 MAXVALUE 999999`), and a `CHECK` constraint enforces six digits. Numbers are unique even under concurrent sign-ups. If a registration transaction is rolled back, the sequence leaves a gap; this is normal and harmless. Admin accounts have no `Student` row, so they never use up student numbers.
- **Authorisation is enforced on the server.**
  - `getCourseAccess()` in `src/lib/access.ts` is the single policy for who can open which course.
  - Lesson bodies and video URLs are only loaded after that check passes.
  - Every Server Action re-checks the session and role.
  - `proxy.ts` only does fast, optimistic redirects.
- **Sessions** use opaque 256-bit tokens stored SHA-256-hashed in the `Session` table, with httpOnly, `SameSite=Lax` and (in production) `Secure` cookies. Expiry is a sliding 30 days. Changing or resetting a password signs out other devices.
- **Free-course switching** runs in a transaction with an optimistic-concurrency guard, so two simultaneous requests can't both win. Every selection is recorded in `FreeCourseSelection`.
- **Premium is granted by admins.** Each grant or revocation is recorded in `MembershipChange`. A `premiumExpiresAt` in the past automatically counts as Free.
- **Cache Components are off.** Almost every page reads the signed-in session, so pages are rendered dynamically per request.
- **Rate limiting** for sign-in, registration and password reset uses an in-memory sliding window. If you run more than one instance, use Redis instead.

---

## Testing

```bash
npm test                     # 64 unit + integration tests
npm run build && npm run test:e2e   # end-to-end + accessibility (uses npm run dev locally)
```

- **Unit tests**: the full access-policy matrix, free-course cooldown rules, registration validation (age, UK postcodes, passwords) and utilities.
- **Integration tests** run against a real PostgreSQL test database:
  - the first student gets 400000, and numbers stay sequential;
  - 25 concurrent registrations all get unique numbers;
  - the database CHECK constraint rejects out-of-range numbers;
  - free-course switching, including a race between two simultaneous picks.
- **End-to-end tests** cover:
  - the 4-step registration;
  - free-course access and locking;
  - Premium request → admin approval → full access;
  - building a course in the admin area;
  - **axe** WCAG 2.2 AA checks on public, student and admin pages in light and dark mode.

Set `PW_CHROMIUM_PATH` to use an existing Chromium binary instead of `npx playwright install`.

---

## Deployment notes

- Run `npm run db:deploy` on release, then `npm run build && npm start` (or deploy to Vercel, Render, Railway or Fly with a managed PostgreSQL).
- Set `APP_URL` and SMTP variables so password-reset emails work.
- Review the placeholder **privacy notice**, **terms** and **accessibility statement** before going live.

## Next steps
- Online payments (e.g. Stripe Checkout) can set `membership` and `premiumExpiresAt` in the same way admins do now.
- Email verification, certificates of completion, quizzes.
- Self-service data export and account deletion (UK GDPR).
- A Redis-backed rate limiter for multi-instance deployments.
