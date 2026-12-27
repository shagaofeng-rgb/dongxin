create index if not exists analytics_events_session_entry_idx
  on public.analytics_events (session_id, occurred_at, id)
  where event_type = 'page_view';

create index if not exists visitor_sessions_started_id_idx
  on public.visitor_sessions (started_at desc, id desc);

create index if not exists inquiries_created_id_idx
  on public.inquiries (created_at desc, id desc);

create or replace function public.website_visitor_entries_v2(p_ids uuid[])
returns table (session_id uuid, landing_path text)
language sql stable security invoker set search_path = ''
as $function$
  select ids.id, entry.pathname
  from pg_catalog.unnest(p_ids) as ids(id)
  cross join lateral (
    select e.pathname
    from public.analytics_events e
    where e.session_id = ids.id and e.event_type = 'page_view'
    order by e.occurred_at, e.id
    limit 1
  ) as entry;
$function$;

create or replace function public.website_dashboard_v2(p_from timestamptz, p_until timestamptz)
returns jsonb
language sql stable security invoker set search_path = ''
as $function$
with event_window as materialized (
  select id, event_type, pathname, visitor_id, session_id, occurred_at, duration_ms, metadata
  from public.analytics_events
  where occurred_at >= p_from and occurred_at < p_until
),
inquiry_window as materialized (
  select created_at from public.inquiries
  where created_at >= p_from and created_at < p_until
),
views as (
  select pathname, visitor_id, session_id from event_window where event_type = 'page_view'
),
sessions_seen as (select distinct session_id from views),
entries as (
  select entry.referrer, entry.country, entry.metadata
  from sessions_seen s
  cross join lateral (
    select e.referrer, e.country, e.metadata
    from public.analytics_events e
    where e.session_id = s.session_id and e.event_type = 'page_view'
    order by e.occurred_at, e.id
    limit 1
  ) entry
),
attribution as (
  select
    nullif(btrim(metadata->>'utm_source'), '') as utm,
    (pg_catalog.regexp_match(metadata->>'query', '(^|&)utm_source=([^&]+)'))[2] as legacy_utm,
    (pg_catalog.regexp_match(lower(referrer), '^https?://([^/:?#]+)'))[1] as host
  from entries
),
sources as (
  select
    case when utm is not null then 'utm' when legacy_utm is not null then 'legacy_utm'
      when host is not null then 'host' else 'unknown' end as kind,
    coalesce(utm, legacy_utm, host, '') as value,
    count(*) as count
  from attribution
  group by 1, 2
),
countries as (
  select coalesce(nullif(country, ''), '未知') as code, count(*) as count
  from entries
  group by 1
  order by count desc, code
  limit 8
),
top_pages as (
  select pathname as path, count(*) as views
  from views group by pathname order by views desc, pathname limit 6
),
durations as (
  select sum(duration_ms) as duration_ms
  from event_window
  where event_type = 'page_exit' and duration_ms is not null
  group by session_id, coalesce(nullif(metadata->>'view_id', ''), id::text)
),
per_day as (
  select (occurred_at at time zone 'Asia/Shanghai')::date as day,
    count(*) filter (where event_type = 'page_view') as visits,
    count(*) filter (where event_type = 'whatsapp_click') as whatsapp
  from event_window group by 1
),
inquiries_per_day as (
  select (created_at at time zone 'Asia/Shanghai')::date as day, count(*) as inquiries
  from inquiry_window group by 1
),
days as (
  select day::date
  from pg_catalog.generate_series(
    (p_from at time zone 'Asia/Shanghai')::date::timestamp,
    ((p_until - interval '1 microsecond') at time zone 'Asia/Shanghai')::date::timestamp,
    interval '1 day'
  ) day
)
select jsonb_build_object(
  'metrics', jsonb_build_object(
    'pageViews', (select count(*) from views),
    'visitors', (select count(distinct visitor_id) from views),
    'sessions', (select count(*) from sessions_seen),
    'inquiries', (select count(*) from inquiry_window),
    'whatsapp', (select count(*) from event_window where event_type = 'whatsapp_click'),
    'whatsappSessions', (select count(distinct session_id) from event_window where event_type = 'whatsapp_click'),
    'averageDuration', (select coalesce(round(avg(duration_ms)), 0) from durations),
    'durationSamples', (select count(*) from durations)
  ),
  'trend', coalesce((
    select jsonb_agg(jsonb_build_object(
      'date', days.day, 'visits', coalesce(per_day.visits, 0),
      'whatsapp', coalesce(per_day.whatsapp, 0), 'inquiries', coalesce(inquiries_per_day.inquiries, 0)
    ) order by days.day)
    from days
    left join per_day using (day)
    left join inquiries_per_day using (day)
  ), '[]'::jsonb),
  'topPages', coalesce((select jsonb_agg(top_pages order by top_pages.views desc, top_pages.path) from top_pages), '[]'::jsonb),
  'sources', coalesce((select jsonb_agg(sources) from sources), '[]'::jsonb),
  'countries', coalesce((select jsonb_agg(countries order by countries.count desc, countries.code) from countries), '[]'::jsonb),
  'lastRecordAt', greatest(
    (select max(occurred_at) from public.analytics_events),
    (select max(created_at) from public.inquiries)
  )
);
$function$;

revoke all on function public.website_dashboard_v2(timestamptz, timestamptz) from public, anon, authenticated;
revoke all on function public.website_visitor_entries_v2(uuid[]) from public, anon, authenticated;
grant execute on function public.website_dashboard_v2(timestamptz, timestamptz) to service_role;
grant execute on function public.website_visitor_entries_v2(uuid[]) to service_role;
