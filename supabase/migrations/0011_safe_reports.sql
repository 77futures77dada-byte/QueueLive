-- QueueLive: reports that cannot be forged or repeated.
--
-- NOT APPLIED. Read docs/DB.md first: deploy the new site, then run this.
-- Nothing is deleted. Undo: supabase/rollback/0011_safe_reports.sql.
-- Tested on a real Postgres by tests/migration.test.mjs.
--
--   1. queue_reports.wait_bucket: the exact answer, one of four. load_level only
--      has three steps, so "3-5 hours" and "over 5 hours" both land in 'high'.
--   2. Visitors can no longer insert rows marked source = 'staff'.
--   3. The phone sends the age of a report in seconds, never a time: its clock may
--      be wrong. The server counts created_at back from its own clock. A report
--      older than 30 minutes is refused.
--   4. The same report sent again is stored once: the phone gives it an id.
--   5. One visitor report per device and hospital in 30 minutes, counted by
--      received_at. The hospital's staff have no such limit.
--   6. staff_report(): the staff page writes through its token, with the same four
--      answers as a visitor.

begin;

-- 1. the exact answer --------------------------------------------------------
alter table queue_reports
  add column if not exists wait_bucket text
  check (wait_bucket in ('lt1', '1to3', '3to5', 'gt5'));

-- age_seconds: from the tap to the sending, as the phone measured it.
-- received_at: when the server got the report. Empty for older rows.
alter table queue_reports
  add column if not exists age_seconds integer,
  add column if not exists received_at timestamptz;

-- 2. visitors are visitors ---------------------------------------------------
drop policy if exists "public insert queue_reports" on queue_reports;
create policy "public insert queue_reports"
  on queue_reports for insert
  with check (source = 'public');

-- 3. time, repeats and the limit ----------------------------------------------
create or replace function public.guard_queue_report()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_same boolean;
begin
  -- The same report twice at the same moment: the second waits for the first.
  perform pg_advisory_xact_lock(hashtextextended(new.id::text, 0));
  select r.location_id = new.location_id and r.source = new.source
    into v_same
    from queue_reports r
    where r.id = new.id;
  if v_same then
    -- The phone did not hear our first answer. For it this is a success.
    raise exception 'already_saved' using errcode = 'unique_violation';
  elsif not v_same then
    raise exception 'id_taken';
  end if;

  -- Whatever the sender wrote into the two times is thrown away.
  new.age_seconds := greatest(coalesce(new.age_seconds, 0), 0);
  if new.age_seconds > 30 * 60 then
    raise exception 'too_old';
  end if;
  new.received_at := now();
  new.created_at := now() - make_interval(secs => new.age_seconds);

  if new.source = 'public' then
    -- Two different reports at the same moment must not both pass the check below.
    perform pg_advisory_xact_lock(hashtextextended(new.device_id || new.location_id::text, 0));
    if exists (
      select 1
      from queue_reports r
      where r.location_id = new.location_id
        and r.device_id = new.device_id
        and r.source = 'public'
        and coalesce(r.received_at, r.created_at) > now() - interval '30 minutes'
    ) then
      raise exception 'rate_limited';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists guard_queue_report on queue_reports;
create trigger guard_queue_report
  before insert on queue_reports
  for each row execute function public.guard_queue_report();

-- 4. staff write through the token --------------------------------------------
create or replace function public.staff_report(
  p_token text,
  p_wait text,
  p_id uuid default gen_random_uuid(),
  p_age_seconds integer default 0
)
returns timestamptz
language plpgsql
security definer
set search_path = public
as $$
declare
  v_location uuid;
  v_time timestamptz;
begin
  select location_id into v_location from staff_tokens where token = p_token;
  if v_location is null then
    raise exception 'invalid_token';
  end if;
  begin
    -- Any other p_wait gives no level, and the column refuses an empty one.
    insert into queue_reports (id, location_id, load_level, wait_bucket, device_id, source, age_seconds)
    values (
      p_id, v_location,
      (case p_wait when 'lt1' then 'low' when '1to3' then 'medium' when '3to5' then 'high' when 'gt5' then 'high' end)::load_level,
      p_wait, 'staff-kiosk:' || v_location, 'staff', p_age_seconds
    )
    returning created_at into v_time;
  exception when unique_violation then
    -- already_saved: answer with the time that is stored.
    select created_at into strict v_time from queue_reports where id = p_id;
  end;
  return v_time;
end;
$$;

revoke all on function public.staff_report(text, text, uuid, integer) from public;
grant execute on function public.staff_report(text, text, uuid, integer) to anon, authenticated;

notify pgrst, 'reload schema';

commit;
