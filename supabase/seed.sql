-- Run in Supabase SQL Editor after schema.sql (idempotent enough for dev).

insert into public.charities (id, name, description, featured)
values
  ('a0000001-0000-4000-8000-000000000001', 'Fairway Youth Golf', 'Youth coaching and equipment.', true),
  ('a0000002-0000-4000-8000-000000000002', 'Green Links Conservation', 'Course habitat restoration.', false),
  ('a0000003-0000-4000-8000-000000000003', 'Community Putting Fund', 'Local access programmes.', false)
on conflict (id) do nothing;

-- One open draft draw so score entry can sync into `entries` before you run the draw.
insert into public.draws (id, draw_date, numbers, status)
values
  ('b0000001-0000-4000-8000-000000000001', current_date, '{}', 'draft')
on conflict (id) do nothing;
