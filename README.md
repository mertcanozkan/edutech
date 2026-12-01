# EduTech — premium online study platform

EduTech is an online learning platform with free and premium memberships.

- Students register with their personal details and are issued a unique **six-digit student number starting at 400000**.
- **Free members** can study **one** course from the free collection. They can switch it once every 30 days.
- **Premium members**, upgraded by an administrator, can access **every** course.
- Administrators manage students, Premium requests, categories, courses, modules and lessons from a built-in dashboard.

Built with **Next.js 16** (App Router, React 19, TypeScript), **Tailwind CSS v4**, **Prisma 7** and **PostgreSQL**.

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

## Getting started

### Prerequisites
- Node.js 20.9+ (22 recommended)
- PostgreSQL 14+

### Setup

```bash
npm install                 # also generates the Prisma client
cp .env.example .env        # then edit DATABASE_URL etc.

# Create the databases (example for a local PostgreSQL)
createdb edutech
createdb edutech_test       # only needed for integration tests

npm run db:migrate          # apply migrations (creates the student-number sequence)
npm run db:seed             # demo catalogue, admin and two demo students
npm run dev                 # http://localhost:3000
```

### Demo accounts (from the seed)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@edutech.local` | `ChangeMe-Admin-2026!` (set `SEED_ADMIN_PASSWORD`) |
| Free student (#400000) | `free@edutech.local` | `Student-Demo-2026!` |
| Premium student (#400001) | `premium@edutech.local` | `Student-Demo-2026!` |

> Change these passwords, or don't seed demo users, in any shared environment. For production, create an administrator with `npm run create-admin -- you@example.com "a-long-password"`.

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
