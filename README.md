# Golf Charity Subscription Platform

Production-focused subscription product where users submit rolling golf scores, fund selected charities, and enter prize draws.

## Architecture

- Frontend: Next.js App Router + Tailwind CSS + Framer Motion
- Backend: Supabase Auth + PostgreSQL + RLS policies
- Business logic: `services/` modules for score rolling window, draw engine, subscriptions, and charity pool
- Deployment: Vercel for frontend, Supabase cloud project for data/auth

## PRD Mapping

- Auth system: email/password Supabase auth, server-side protected routes via `middleware.ts`
- Subscription system: monthly/yearly plan activation via `subscriptions` + `users.subscription_status`
- Score system: score range validation 1-45 and rolling 5-score replacement in `services/score-service.ts`
- Draw engine: 5 random numbers in range 1-45, 3/4/5 match logic, winner records, rollover count
- Prize calculation: 40/35/25 split for 5/4/3 matches in `services/draw-service.ts`
- Charity logic: minimum 10% contribution and donation pool calculation in `services/charity-service.ts`
- Frontend pages:
  - `/` Home + CTA
  - `/dashboard` subscription, charity, score summary, winnings
  - `/score-entry` score submission
  - `/draw-results` latest draw + winners + celebration
  - `/admin` manage users + run draw + view winners

## Database Schema Reasoning

All required PRD tables are defined in `supabase/schema.sql`:

- `users` stores profile + subscription + charity preferences
- `charities` supports featured charity content
- `scores` uses date + created_at to enforce rolling last-5 logic
- `draws`, `entries`, `winners` separate draw lifecycle and prize outcomes
- `subscriptions` keeps historical plan windows

Security:

- RLS enabled on user-owned tables
- Policies enforce user access to their own rows
- Public read access for `charities` and published draw reads

## Setup

1. Create a new Supabase project.
2. Run SQL from `supabase/schema.sql` (creates tables, RLS policies, FKs, unique constraint on `entries`, and the `handle_new_user` trigger).
3. Run `supabase/seed.sql` in the SQL Editor so charities and a **draft** draw exist (needed for charity dropdown, admin draw selector, and syncing scores into `entries`).
4. Copy `.env.example` to `.env` and fill:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY` (Supabase Dashboard → Settings → API → `service_role`) — required for **Run draw** in `/admin` only. Never commit this key or expose it to the browser.
   - `ADMIN_EMAILS` (comma-separated) — restricts `/admin` to admin users only.
5. If you already ran an older `schema.sql`, run `supabase/migrate-existing-projects.sql` once to align policies, FK, unique constraint, and trigger.
6. **Sign up without email confirmation (recommended for this demo):** Supabase Dashboard → **Authentication** → **Providers** → **Email** → turn **off** “Confirm email”. New users get a session immediately and can use the same password to sign in. (If confirmation stays on, sign-up redirects to `/auth?created=1` until the user confirms.)
7. Install dependencies:
  - `npm install`
8. Start app:
  - `npm run dev`

## How data connects

- **Scores** (`scores` table): saved from `/score-entry`; rolling last 5 per user.
- **Draw entries** (`entries` table): after each score save, the app **upserts** one row per user for the latest **draft** draw, storing a snapshot array `user_scores_snapshot` from current scores. That is what **Run draw** uses.
- **Charity** (`users.charity_id`): must reference a real row in `charities` (FK). Use seed data or insert your own charities first.

## Row Level Security (policies you must have)

These are defined in `supabase/schema.sql` (and in `migrate-existing-projects.sql` for older DBs):


| Table / area    | Policy name                          | Purpose                                                                  |
| --------------- | ------------------------------------ | ------------------------------------------------------------------------ |
| `users`         | Users can view own profile           | `select` where `auth.uid() = id`                                         |
| `users`         | Users can update own profile         | `update` own row                                                         |
| `users`         | Users can insert own profile         | `insert` with `auth.uid() = id`                                          |
| `users`         | Authenticated read all users         | `select` for `authenticated` (demo: admin list, pool, emails on results) |
| `scores`        | Users own scores                     | full access to own rows                                                  |
| `entries`       | Users own entries                    | full access to own rows                                                  |
| `entries`       | Entries readable for published draws | `select` when linked draw is `published`                                 |
| `winners`       | Users own winners                    | `select` own rows                                                        |
| `winners`       | Published draw winners readable      | `select` when draw is `published`                                        |
| `subscriptions` | Users own subscriptions              | full access to own rows                                                  |
| `charities`     | Public charities readable            | anyone can `select`                                                      |
| `draws`         | Public draws readable                | anyone can `select`                                                      |


**Database trigger (not RLS):** `on_auth_user_created` on `auth.users` calls `public.handle_new_user()` to insert into `public.users` when someone signs up.

**Constraints:** `users.charity_id` → `charities(id)`; `entries (user_id, draw_id)` unique for upserts.

## Demo Credentials

Create test users in `/auth` after setup, for example:

- `demo@golfcharity.app` / `DemoPass123!`
- `admin@golfcharity.app` / `AdminPass123!`

## Deployment

### Supabase

- Provision new project
- Run schema SQL
- Seed `charities` and at least one `draws` record

### Vercel

- Create new Vercel account/project
- Import repository
- Set environment variables from `.env`
- Deploy

