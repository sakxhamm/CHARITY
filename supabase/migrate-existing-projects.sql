-- Run this in Supabase SQL Editor if you already applied an older schema.sql
-- without the policies / constraints below. Safe to run once (idempotent where possible).

-- Policies (RLS)
drop policy if exists "Authenticated read all users" on public.users;
create policy "Authenticated read all users" on public.users for select to authenticated using (true);

drop policy if exists "Published draw winners readable" on public.winners;
create policy "Published draw winners readable" on public.winners for select using (
  exists (
    select 1 from public.draws d
    where d.id = winners.draw_id and d.status = 'published'
  )
);

drop policy if exists "Entries readable for published draws" on public.entries;
create policy "Entries readable for published draws" on public.entries for select using (
  exists (
    select 1 from public.draws d
    where d.id = entries.draw_id and d.status = 'published'
  )
);

-- FK: charity_id must reference a real charity when set
alter table public.users drop constraint if exists users_charity_id_fkey;
alter table public.users
  add constraint users_charity_id_fkey foreign key (charity_id) references public.charities (id) on delete set null;

-- One entry per user per draw (required for upsert from the app)
delete from public.entries a
using public.entries b
where a.id > b.id
  and a.user_id = b.user_id
  and a.draw_id = b.draw_id;

alter table public.entries drop constraint if exists entries_user_draw_unique;
alter table public.entries add constraint entries_user_draw_unique unique (user_id, draw_id);

-- Auto-create profile row on signup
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
