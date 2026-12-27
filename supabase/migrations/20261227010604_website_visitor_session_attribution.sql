-- Project only the entry fields used by the admin list and its detail panel.
-- A session may only have a form, click or exit. Keep such rows visible.
create view public.website_visitor_sessions_v2
with (security_invoker = true) as
select s.id, s.visitor_id, s.started_at, s.last_seen_at, s.ended_at, s.device_type,
  coalesce(entry.pathname, s.landing_path) as landing_path,
  case when entry.pathname is null then s.country else entry.country end as country,
  nullif(btrim(entry.metadata->>'utm_source'), '') as utm_source,
  (pg_catalog.regexp_match(entry.metadata->>'query', '(^|&)utm_source=([^&]+)'))[2] as legacy_utm,
  (pg_catalog.regexp_match(lower(case when entry.pathname is null then s.referrer else entry.referrer end),
    '^https?://([^/:?#]+)'))[1] as source_host
from public.visitor_sessions s
left join lateral (
  select e.pathname, e.country, e.referrer, e.metadata
  from public.analytics_events e
  where e.session_id = s.id and e.event_type = 'page_view'
  order by e.occurred_at, e.id
  limit 1
) entry on true;

revoke all on public.website_visitor_sessions_v2 from public, anon, authenticated;
grant select on public.website_visitor_sessions_v2 to service_role;
