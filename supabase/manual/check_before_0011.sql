-- Read only. Run in Supabase, SQL Editor, before migration 0011: it changes nothing
-- and shows no token. What to expect and when to stop: docs/DB.md.

select * from (
  select 1 as n, 'rls' as what, c.relname::text as name,
    case when c.relrowsecurity then 'on' else 'OFF' end as detail
  from pg_class c
  where c.relnamespace = 'public'::regnamespace and c.relname in ('queue_reports', 'staff_tokens')

  union all
  select 2, 'policy', p.tablename || ': ' || p.policyname,
    p.cmd || ' to ' || array_to_string(p.roles, ', ') || ', ' || lower(p.permissive)
      || ', using ' || coalesce(p.qual, '-') || ', check ' || coalesce(p.with_check, '-')
  from pg_policies p
  where p.schemaname = 'public' and p.tablename in ('queue_reports', 'staff_tokens')

  union all
  select 3, 'visitor rights', 'staff_tokens: ' || r.role,
    case when has_any_column_privilege(r.role, 'public.staff_tokens', 'select, insert, update, references')
           or has_table_privilege(r.role, 'public.staff_tokens', 'delete, truncate, trigger')
      then 'HAS RIGHTS' else 'none' end
  from (values ('anon'), ('authenticated')) r(role)

  union all
  select 4, 'function', f.oid::regprocedure::text,
    case when f.prosecdef then 'security definer' else 'security invoker' end
      || ', returns ' || pg_get_function_result(f.oid)
  from pg_proc f
  where f.proname in ('staff_report', 'guard_queue_report')
    or (f.pronamespace = 'public'::regnamespace and f.prosrc ilike '%staff_tokens%')

  union all
  select 5, 'trigger', t.tgname::text,
    case t.tgenabled when 'D' then 'disabled, ' else '' end || pg_get_triggerdef(t.oid)
  from pg_trigger t
  where t.tgrelid = 'public.queue_reports'::regclass and not t.tgisinternal

  union all
  select 6, 'column', c.column_name::text,
    c.udt_name || case c.is_nullable when 'YES' then ', may be empty' else ', never empty' end
      || coalesce(', default ' || c.column_default, '')
  from information_schema.columns c
  where c.table_schema = 'public' and c.table_name = 'queue_reports'

  union all
  select 7, 'key', k.conname::text, pg_get_constraintdef(k.oid)
  from pg_constraint k
  where k.conrelid = 'public.queue_reports'::regclass and k.contype in ('p', 'u', 'c')

  union all
  select 8, 'rows', 'queue_reports with an empty device_id', count(*)::text
  from queue_reports where coalesce(trim(device_id), '') = ''

  union all
  select 9, 'rows', 'staff_tokens, hospitals with a link', count(*)::text
  from staff_tokens
) result
order by n, name;
