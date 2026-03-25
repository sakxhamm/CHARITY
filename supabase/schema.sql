create extension if not exists "pgcrypto";

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  subscription_status text not null default 'inactive',
  plan_type text,
  charity_id uuid,
  charity_percentage integer not null default 10 check (charity_percentage >= 10)
);

create table if not exists public.charities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null,
  image text,
  featured boolean not null default false
);

alter table public.users
  add constraint users_charity_id_fkey foreign key (charity_id) references public.charities (id) on delete set null;

create table if not exists public.scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  score integer not null check (score between 1 and 45),
  date date not null,
  created_at timestamptz not null default now()
);

create table if not exists public.draws (
  id uuid primary key default gen_random_uuid(),
  draw_date date not null,
  numbers int[] not null default '{}',
  status text not null default 'draft'
);

create table if not exists public.entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  draw_id uuid not null references public.draws(id) on delete cascade,
  user_scores_snapshot int[] not null,
  constraint entries_user_draw_unique unique (user_id, draw_id)
);

create table if not exists public.winners (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  draw_id uuid not null references public.draws(id) on delete cascade,
  match_type integer not null check (match_type in (3, 4, 5)),
  prize numeric(12,2) not null default 0,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  plan text not null,
  start_date timestamptz not null,
  end_date timestamptz not null
);

alter table public.users enable row level security;
alter table public.scores enable row level security;
alter table public.entries enable row level security;
alter table public.winners enable row level security;
alter table public.subscriptions enable row level security;

create policy "Users can view own profile" on public.users for select using (auth.uid() = id);
create policy "Users can update own profile" on public.users for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.users for insert with check (auth.uid() = id);

create policy "Users own scores" on public.scores for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users own entries" on public.entries for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users own winners" on public.winners for select using (auth.uid() = user_id);
create policy "Users own subscriptions" on public.subscriptions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Public charities readable" on public.charities for select using (true);
create policy "Public draws readable" on public.draws for select using (true);

-- Demo-friendly: authenticated users can read all profiles (admin list, donation pool, winner emails).
-- Tighten in production (e.g. service_role-only or role flags).
create policy "Authenticated read all users" on public.users for select to authenticated using (true);

-- Anyone can read winners once the draw is published (results page).
create policy "Published draw winners readable" on public.winners for select using (
  exists (
    select 1 from public.draws d
    where d.id = winners.draw_id and d.status = 'published'
  )
);

-- Entries for a published draw are readable (e.g. auditing); draw execution still uses service role.
create policy "Entries readable for published draws" on public.entries for select using (
  exists (
    select 1 from public.draws d
    where d.id = entries.draw_id and d.status = 'published'
  )
);

-- Mirror auth.users into public.users on signup (works with or without email confirmation).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, subscription_status, charity_percentage)
  values (new.id, coalesce(new.email, ''), 'inactive', 10)
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
