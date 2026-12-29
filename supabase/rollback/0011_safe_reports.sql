-- Undo of migrations/0011_safe_reports.sql.
--
-- No report is deleted, but three columns go away with what is in them: the
-- visitor's exact answer, the age and the time of receiving. After this anybody
-- can again insert a row marked as staff. The new site keeps working.

begin;

drop trigger if exists guard_queue_report on queue_reports;
drop function if exists public.guard_queue_report();
drop function if exists public.staff_report(text, load_level, uuid, integer);

drop policy if exists "public insert queue_reports" on queue_reports;
create policy "public insert queue_reports"
  on queue_reports for insert
  with check (true);

alter table queue_reports
  drop column if exists wait_bucket,
  drop column if exists age_seconds,
  drop column if exists received_at;

notify pgrst, 'reload schema';

commit;
