-- ============================================================
-- BANKPREP by Pankaj Bora — Phase 3B Migration
-- Server-Controlled Privacy-Safe Leaderboard & XP Integrity
-- Idempotent & additive: safe to re-run
-- ============================================================

-- 1. Prevent duplicate XP events for identical event keys per user
create unique index if not exists idx_xp_events_user_id_unique
  on public.xp_events (user_id, id);

create index if not exists idx_xp_events_created_at
  on public.xp_events (created_at desc);

-- 2. Privacy-safe server-controlled leaderboard RPC
--    Aggregates xp_events over 7 days (weekly) or 30 days (monthly)
--    Returns ONLY display_name (first name + last initial, never email), target_exam, and period XP.
create or replace function public.get_xp_leaderboard(
  period text default 'weekly',
  lim integer default 20
)
returns table (
  rank integer,
  user_id uuid,
  display_name text,
  target_exam text,
  period_xp bigint,
  total_xp integer,
  study_streak integer,
  is_current_user boolean
)
language sql
stable
security definer
set search_path = public
as $$
  with window_start as (
    select case
      when lower(coalesce(period, 'weekly')) = 'monthly'
        then now() - interval '30 days'
      else now() - interval '7 days'
    end as since_ts
  ),
  xp_agg as (
    select
      e.user_id,
      coalesce(sum(e.delta), 0)::bigint as earned_xp
    from public.xp_events e, window_start w
    where e.created_at >= w.since_ts
    group by e.user_id
  ),
  ranked as (
    select
      p.id as user_id,
      case
        when length(trim(coalesce(p.full_name, ''))) = 0 then 'Aspirant'
        when position(' ' in trim(p.full_name)) > 0 then
          split_part(trim(p.full_name), ' ', 1) || ' ' ||
          upper(left(split_part(trim(p.full_name), ' ', 2), 1)) || '.'
        else trim(p.full_name)
      end as display_name,
      coalesce(p.target_exam, 'ibps-po') as target_exam,
      coalesce(x.earned_xp, 0)::bigint as period_xp,
      coalesce(p.xp, 0) as total_xp,
      coalesce(p.study_streak, 0) as study_streak,
      (p.id = auth.uid()) as is_current_user
    from public.profiles p
    left join xp_agg x on x.user_id = p.id
    where p.role = 'student'
  )
  select
    row_number() over (order by r.period_xp desc, r.total_xp desc, r.study_streak desc, r.user_id asc)::integer as rank,
    r.user_id,
    r.display_name,
    r.target_exam,
    r.period_xp,
    r.total_xp,
    r.study_streak,
    r.is_current_user
  from ranked r
  where r.period_xp > 0 or r.is_current_user
  order by rank asc
  limit greatest(1, least(coalesce(lim, 20), 50));
$$;

revoke all on function public.get_xp_leaderboard(text, integer) from public;
grant execute on function public.get_xp_leaderboard(text, integer) to authenticated;

-- 3. Idempotent XP award RPC (prevents duplicate XP for the same event_key)
create or replace function public.award_xp_once(
  p_event_id text,
  p_event_type text,
  p_delta integer,
  p_meta text default ''
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_inserted integer := 0;
begin
  if v_uid is null then
    return false;
  end if;
  if p_delta < -500 or p_delta > 500 then
    raise exception 'Invalid XP delta';
  end if;

  insert into public.xp_events (id, user_id, event_type, delta, meta)
  values (p_event_id, v_uid, p_event_type, p_delta, coalesce(p_meta, ''))
  on conflict (id) do nothing;

  get diagnostics v_inserted = row_count;

  if v_inserted > 0 then
    update public.profiles
    set
      xp = greatest(0, xp + p_delta),
      weekly_xp = greatest(0, weekly_xp + p_delta)
    where id = v_uid;
    return true;
  end if;

  return false;
end;
$$;

revoke all on function public.award_xp_once(text, text, integer, text) from public;
grant execute on function public.award_xp_once(text, text, integer, text) to authenticated;
