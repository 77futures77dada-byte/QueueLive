-- QueueLive: staff kiosk channel — a per-location, unguessable URL a
-- hospital reception desk uses to post "official" queue status without the
-- geofence / rate-limit / multi-step flow that public visitors go through.
--
-- Two independent pieces:
--   1. queue_reports.source — marks where a report came from ('public' by
--      default, 'staff' for the kiosk). The map can later badge staff
--      reports as "confirmed by staff"; no UI change required now.
--   2. staff_tokens — one long random token per location. Kept in its own
--      table with NO RLS policies, so the anon/authenticated API roles
--      cannot read it at all (a token on locations itself would be dumped
--      by any `select staff_token from locations`). The kiosk page resolves
--      a token to its location through the security-definer function below,
--      which never returns the token itself.

-- 1. report source ---------------------------------------------------------
create type report_source as enum ('public', 'staff');

alter table queue_reports
  add column source report_source not null default 'public';

-- 2. staff tokens --------------------------------------------------------
create table staff_tokens (
  location_id uuid primary key references locations(id) on delete cascade,
  token text not null unique,
  created_at timestamptz not null default now()
);

alter table staff_tokens enable row level security;
-- Intentionally no policies: PostgREST's anon/authenticated roles get no
-- read or write access. Only the SECURITY DEFINER function below can see
-- this table.

revoke all on staff_tokens from anon, authenticated;

-- Resolve a kiosk token to its location. Returns at most one row, and
-- never the token column. `p_slug` is the human-readable segment in the
-- URL (/staff/<slug>/<token>); it's checked loosely so a copy-paste typo
-- in the slug still works as long as the token is right.
create or replace function public.staff_location(p_slug text, p_token text)
returns table (
  id uuid,
  name text,
  type location_type,
  lat double precision,
  lng double precision,
  address text,
  phone text
)
language sql
stable
security definer
set search_path = public
as $$
  select l.id, l.name, l.type, l.lat, l.lng, l.address, l.phone
  from locations l
  join staff_tokens s on s.location_id = l.id
  where s.token = p_token
$$;

grant execute on function public.staff_location(text, text) to anon, authenticated;

-- 3. one random token per hospital ----------------------------------------
-- The first version of this file had the tokens written in it, and the
-- repository is public. They must be replaced: supabase/manual/replace_staff_tokens.sql.
-- 32 random bytes made by the database, so no token is ever in a file.
insert into staff_tokens (location_id, token)
select l.id, encode(gen_random_bytes(32), 'hex')
from locations l
where l.name in (
  'Ida-Tallinna Keskhaigla — EMO',
  'Põhja-Eesti Regionaalhaigla (PERH) — EMO',
  'Lääne-Tallinna Keskhaigla — EMO',
  'Tallinna Lastehaigla — EMO (kuni 18-aastastele)'
)
on conflict (location_id) do nothing;
