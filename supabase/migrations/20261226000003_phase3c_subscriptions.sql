-- ============================================================
-- BANKPREP by Pankaj Bora — Phase 3C Migration
-- Free & Premium Subscription & Entitlement Foundation
-- Idempotent & additive: safe to re-run
-- ============================================================

-- 1. SUBSCRIPTION PLANS (DB-backed pricing catalog)
create table if not exists public.subscription_plans (
  id text primary key,
  slug text not null unique,
  name text not null,
  description text not null default '',
  price_inr integer not null check (price_inr >= 0),
  price_paise integer not null check (price_paise >= 0),
  duration_days integer not null check (duration_days >= 0),
  features jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.subscription_plans enable row level security;

drop policy if exists "Anyone reads active subscription plans" on public.subscription_plans;
create policy "Anyone reads active subscription plans"
  on public.subscription_plans for select
  using (is_active = true or public.is_admin());

drop policy if exists "Admin manages subscription plans" on public.subscription_plans;
create policy "Admin manages subscription plans"
  on public.subscription_plans for all
  using (public.is_admin())
  with check (public.is_admin());

create index if not exists idx_subscription_plans_active_order
  on public.subscription_plans (is_active, sort_order asc);

-- 2. USER SUBSCRIPTIONS (NO client INSERT/UPDATE/DELETE policies)
create table if not exists public.user_subscriptions (
  id text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  plan_id text not null references public.subscription_plans (id) on delete restrict,
  status text not null check (status in ('active', 'expired', 'cancelled', 'pending')),
  starts_at timestamptz not null default now(),
  expires_at timestamptz,
  source text not null default 'manual_admin' check (source in ('free', 'manual_admin', 'razorpay')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_subscriptions enable row level security;

drop policy if exists "Users read own subscriptions" on public.user_subscriptions;
create policy "Users read own subscriptions"
  on public.user_subscriptions for select
  using (auth.uid() = user_id or public.is_admin());

-- Explicitly NO client insert/update/delete policies on user_subscriptions!

create index if not exists idx_user_subscriptions_user_status
  on public.user_subscriptions (user_id, status, expires_at desc);

-- 3. USER ENTITLEMENTS (NO client INSERT/UPDATE/DELETE policies)
create table if not exists public.user_entitlements (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  tier text not null default 'free' check (tier in ('free', 'premium')),
  active_plan_id text references public.subscription_plans (id) on delete set null,
  expires_at timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.user_entitlements enable row level security;

drop policy if exists "Users read own entitlement" on public.user_entitlements;
create policy "Users read own entitlement"
  on public.user_entitlements for select
  using (auth.uid() = user_id or public.is_admin());

-- Explicitly NO client insert/update/delete policies on user_entitlements!

create index if not exists idx_user_entitlements_tier_expiry
  on public.user_entitlements (tier, expires_at);

-- 4. SUBSCRIPTION AUDIT LOGS (Admin read-only; written by trusted RPCs)
create table if not exists public.subscription_audit_logs (
  id text primary key,
  target_user_id uuid not null references public.profiles (id) on delete cascade,
  actor_user_id uuid references public.profiles (id) on delete set null,
  action text not null check (action in ('grant', 'revoke', 'expire', 'plan_update')),
  plan_id text references public.subscription_plans (id) on delete set null,
  details text not null default '',
  created_at timestamptz not null default now()
);

alter table public.subscription_audit_logs enable row level security;

drop policy if exists "Admin reads subscription audit logs" on public.subscription_audit_logs;
create policy "Admin reads subscription audit logs"
  on public.subscription_audit_logs for select
  using (public.is_admin());

create index if not exists idx_sub_audit_created_at
  on public.subscription_audit_logs (created_at desc);

-- 5. TRUSTED SERVER-SIDE ENTITLEMENT CHECK RPC
create or replace function public.get_my_entitlement()
returns table (
  tier text,
  plan_id text,
  plan_name text,
  status text,
  expires_at timestamptz,
  is_expired boolean
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_ent public.user_entitlements%rowtype;
  v_plan_name text := 'Free Plan';
begin
  if v_uid is null then
    return query select 'free'::text, 'free'::text, 'Free Plan'::text, 'active'::text, null::timestamptz, false;
    return;
  end if;

  select * into v_ent from public.user_entitlements where user_id = v_uid;

  if not found then
    return query select 'free'::text, 'free'::text, 'Free Plan'::text, 'active'::text, null::timestamptz, false;
    return;
  end if;

  if v_ent.tier = 'premium' and v_ent.expires_at is not null and v_ent.expires_at <= now() then
    -- Auto-expire stale entitlement on server
    update public.user_entitlements
      set tier = 'free', updated_at = now()
      where user_id = v_uid;

    update public.user_subscriptions
      set status = 'expired', updated_at = now()
      where user_id = v_uid and status = 'active' and expires_at <= now();

    select coalesce(name, 'Free Plan') into v_plan_name
      from public.subscription_plans where id = v_ent.active_plan_id;

    return query select
      'free'::text,
      coalesce(v_ent.active_plan_id, 'free'),
      v_plan_name,
      'expired'::text,
      v_ent.expires_at,
      true;
    return;
  end if;

  if v_ent.active_plan_id is not null then
    select coalesce(name, 'Free Plan') into v_plan_name
      from public.subscription_plans where id = v_ent.active_plan_id;
  end if;

  return query select
    v_ent.tier,
    coalesce(v_ent.active_plan_id, 'free'),
    v_plan_name,
    case when v_ent.tier = 'premium' then 'active' else 'active' end,
    v_ent.expires_at,
    false;
end;
$$;

revoke all on function public.get_my_entitlement() from public;
grant execute on function public.get_my_entitlement() to authenticated;

-- 6. AUTHORIZED ADMIN MEMBERSHIP MANAGEMENT RPC (with audit logging)
create or replace function public.admin_manage_subscription(
  p_target_user_id uuid,
  p_plan_id text,
  p_action text,
  p_duration_days integer default null,
  p_notes text default ''
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := auth.uid();
  v_plan public.subscription_plans%rowtype;
  v_days integer;
  v_expires timestamptz;
  v_sub_id text;
  v_audit_id text;
begin
  if not public.is_admin() then
    raise exception 'Forbidden: Only verified administrators may manage subscriptions';
  end if;

  if p_action not in ('grant', 'revoke') then
    raise exception 'Invalid action: must be grant or revoke';
  end if;

  v_sub_id := 'sub_' || replace(gen_random_uuid()::text, '-', '');
  v_audit_id := 'audit_' || replace(gen_random_uuid()::text, '-', '');

  if p_action = 'revoke' then
    update public.user_subscriptions
      set status = 'cancelled', updated_at = now()
      where user_id = p_target_user_id and status = 'active';

    insert into public.user_entitlements (user_id, tier, active_plan_id, expires_at, updated_at)
    values (p_target_user_id, 'free', 'free', null, now())
    on conflict (user_id) do update
      set tier = 'free', active_plan_id = 'free', expires_at = null, updated_at = now();

    insert into public.subscription_audit_logs (id, target_user_id, actor_user_id, action, plan_id, details)
    values (v_audit_id, p_target_user_id, v_actor, 'revoke', 'free', coalesce(p_notes, 'Revoked by admin'));

    return true;
  end if;

  select * into v_plan from public.subscription_plans where id = p_plan_id;
  if not found then
    raise exception 'Subscription plan not found: %', p_plan_id;
  end if;

  v_days := coalesce(p_duration_days, v_plan.duration_days);
  if v_plan.id = 'free' or v_days <= 0 then
    v_expires := null;
  else
    v_expires := now() + make_interval(days => v_days);
  end if;

  -- Close prior active subscriptions
  update public.user_subscriptions
    set status = 'cancelled', updated_at = now()
    where user_id = p_target_user_id and status = 'active';

  insert into public.user_subscriptions (id, user_id, plan_id, status, starts_at, expires_at, source, notes)
  values (
    v_sub_id,
    p_target_user_id,
    v_plan.id,
    'active',
    now(),
    v_expires,
    case when v_plan.id = 'free' then 'free' else 'manual_admin' end,
    coalesce(p_notes, '')
  );

  insert into public.user_entitlements (user_id, tier, active_plan_id, expires_at, updated_at)
  values (
    p_target_user_id,
    case when v_plan.id = 'free' then 'free' else 'premium' end,
    v_plan.id,
    v_expires,
    now()
  )
  on conflict (user_id) do update
    set
      tier = case when v_plan.id = 'free' then 'free' else 'premium' end,
      active_plan_id = v_plan.id,
      expires_at = v_expires,
      updated_at = now();

  insert into public.subscription_audit_logs (id, target_user_id, actor_user_id, action, plan_id, details)
  values (
    v_audit_id,
    p_target_user_id,
    v_actor,
    'grant',
    v_plan.id,
    coalesce(nullif(p_notes, ''), 'Granted ' || v_plan.name || ' for ' || v_days || ' days')
  );

  return true;
end;
$$;

revoke all on function public.admin_manage_subscription(uuid, text, text, integer, text) from public;
grant execute on function public.admin_manage_subscription(uuid, text, text, integer, text) to authenticated;

-- 7. SEED DEFAULT BANKPREP PLANS IDEMPOTENTLY
insert into public.subscription_plans (id, slug, name, description, price_inr, price_paise, duration_days, features, is_active, sort_order)
values
  (
    'free',
    'free',
    'Free Starter',
    'Complete core access for every Indian banking aspirant — forever free.',
    0,
    0,
    0,
    '["All 6 Exam Dashboards & Complete Syllabus", "Topic Explanations (English & Hinglish)", "Daily 20Q Practice Hub & Current Affairs", "Standard Practice MCQs & PYQ Bank", "Starter Prelims Mock Tests", "Smart Revision & XP Leaderboard"]'::jsonb,
    true,
    1
  ),
  (
    'premium_monthly',
    'premium-monthly',
    'Premium Monthly',
    'Flexible 30-day full access for intensive Prelims & Mains sprint preparation.',
    199,
    19900,
    30,
    '["Everything in Free Starter", "Full-Length Prelims & Mains Mock Test Series", "Unlimited AI Study Assistant Doubt Solving", "Downloadable Quant, Grammar & Banking PDFs", "Advanced Topic Weakness & Speed Analytics", "Priority Support by Pankaj Bora Team"]'::jsonb,
    true,
    2
  ),
  (
    'premium_quarterly',
    'premium-quarterly',
    'Premium Quarterly',
    'Best for 90-day IBPS / SBI / RRB exam cycle with 16% savings.',
    499,
    49900,
    90,
    '["Everything in Premium Monthly", "90 Days Uninterrupted Full Access", "Complete IBPS PO, SBI PO & RRB Mains Mocks", "Full PDF Formula & Capsule Library", "Detailed Attempt Comparison & Analytics"]'::jsonb,
    true,
    3
  ),
  (
    'premium_yearly',
    'premium-yearly',
    'Premium Yearly',
    'All-season 365-day pass covering all 6 banking exams — best value (37% off).',
    1499,
    149900,
    365,
    '["Everything in Premium Quarterly", "365 Days Full-Year All-Exam Coverage", "All Upcoming 2026-27 Prelims & Mains Mocks", "Unlimited AI Tutor + Custom Study Plans", "Lifetime Access to Your Attempt History"]'::jsonb,
    true,
    4
  )
on conflict (id) do nothing;
