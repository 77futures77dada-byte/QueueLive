-- QueueLive: reports that cannot be forged or repeated.
--
-- NOT APPLIED. Read docs/DB.md first: deploy the new site, then run this.
-- Nothing is deleted. Undo is at the bottom.
--
--   1. queue_reports.wait_bucket: the visitor's exact answer. load_level only
--      has three steps, so "3-5 hours" and "over 5 hours" both land in 'high'.
--   2. Visitors can no longer insert rows marked source = 'staff'.
--   3. One visitor report per device and hospital in 30 minutes, and the time
--      of a report always comes from the server.
--   4. staff_report(): the staff page writes through its token.

begin;

-- 1. the exact answer --------------------------------------------------------
alter table queue_reports
  add column if not exists wait_bucket text
  check (wait_bucket in ('lt1', '1to3', '3to5', 'gt5'));

-- 2. visitors are visitors ---------------------------------------------------
drop policy if exists "public insert queue_reports" on queue_reports;
create policy "public insert queue_reports"
  on queue_reports for insert
  with check (source = 'public');

-- 3. server time and the 30 minute limit --------------------------------------
create or replace function public.guard_queue_report()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.created_at := now();
  if new.source = 'public' then
    -- Two taps at the same moment must not both pass the check below.
    perform pg_advisory_xact_lock(hashtextextended(new.device_id || new.location_id::text, 0));
    if exists (
      select 1
      from queue_reports r
      where r.location_id = new.location_id
        and r.device_id = new.device_id
        and r.source = 'public'
        and r.created_at > now() - interval '30 minutes'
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
create or replace function public.staff_report(p_token text, p_level load_level)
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
  insert into queue_reports (location_id, load_level, device_id, source)
  values (v_location, p_level, 'staff-kiosk:' || v_location, 'staff')
  returning created_at into v_time;
  return v_time;
end;
$$;

revoke all on function public.staff_report(text, load_level) from public;
grant execute on function public.staff_report(text, load_level) to anon, authenticated;

notify pgrst, 'reload schema';

commit;

-- Undo:
--   begin;
--   drop trigger guard_queue_report on queue_reports;
--   drop function public.guard_queue_report();
--   drop function public.staff_report(text, load_level);
--   drop policy "public insert queue_reports" on queue_reports;
--   create policy "public insert queue_reports" on queue_reports for insert with check (true);
--   alter table queue_reports drop column wait_bucket;
--   notify pgrst, 'reload schema';
--   commit;
