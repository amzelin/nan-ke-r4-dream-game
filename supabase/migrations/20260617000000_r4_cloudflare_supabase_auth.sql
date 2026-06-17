begin;

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.dreams (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default '未命名梦境',
  raw_dream text not null,
  normalized_dream text,
  status text not null default 'draft',
  visibility text not null default 'private',
  spec_json jsonb,
  extension_source text,
  insights_json jsonb,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint dreams_id_user_id_unique unique (id, user_id),
  constraint dreams_status_check check (
    status in (
      'draft',
      'queued',
      'brief_running',
      'game_running',
      'insights_running',
      'ready',
      'failed',
      'deleted'
    )
  ),
  constraint dreams_visibility_private_only check (visibility = 'private')
);

create table if not exists public.dream_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  dream_id uuid not null,
  status text not null default 'queued',
  stage text not null,
  progress integer not null default 0,
  provider_path text,
  model text,
  input_json jsonb,
  output_json jsonb,
  error_message text,
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint dream_jobs_status_check check (
    status in ('queued', 'running', 'succeeded', 'failed', 'canceled')
  ),
  constraint dream_jobs_stage_check check (stage in ('brief', 'game', 'insights')),
  constraint dream_jobs_progress_check check (progress >= 0 and progress <= 100),
  constraint dream_jobs_dream_owner_fk foreign key (dream_id, user_id)
    references public.dreams(id, user_id) on delete cascade
);

create table if not exists public.dream_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  dream_id uuid not null,
  readability numeric,
  dream_expression numeric,
  interaction_response numeric,
  motion_process numeric,
  scene_composition numeric,
  visual_detail numeric,
  note text,
  created_at timestamptz not null default now(),
  constraint dream_scores_readability_check check (readability is null or (readability >= 0 and readability <= 5)),
  constraint dream_scores_dream_expression_check check (dream_expression is null or (dream_expression >= 0 and dream_expression <= 5)),
  constraint dream_scores_interaction_response_check check (interaction_response is null or (interaction_response >= 0 and interaction_response <= 5)),
  constraint dream_scores_motion_process_check check (motion_process is null or (motion_process >= 0 and motion_process <= 5)),
  constraint dream_scores_scene_composition_check check (scene_composition is null or (scene_composition >= 0 and scene_composition <= 5)),
  constraint dream_scores_visual_detail_check check (visual_detail is null or (visual_detail >= 0 and visual_detail <= 5)),
  constraint dream_scores_dream_owner_fk foreign key (dream_id, user_id)
    references public.dreams(id, user_id) on delete cascade
);

create index if not exists profiles_email_idx on public.profiles (email);
create index if not exists dreams_user_created_idx on public.dreams (user_id, created_at desc);
create index if not exists dreams_user_status_idx on public.dreams (user_id, status);
create index if not exists dream_jobs_user_created_idx on public.dream_jobs (user_id, created_at desc);
create index if not exists dream_jobs_dream_created_idx on public.dream_jobs (dream_id, created_at desc);
create index if not exists dream_scores_user_created_idx on public.dream_scores (user_id, created_at desc);
create index if not exists dream_scores_dream_created_idx on public.dream_scores (dream_id, created_at desc);

comment on column public.profiles.email is 'Display only. Authorization must use auth.uid(), not email.';
comment on table public.dreams is 'R4 dream bundles are written by backend service_role only; authenticated browser clients can select owned rows.';
comment on column public.dreams.extension_source is 'Generated executable R4 extension source. Do not allow direct browser writes.';

alter table public.profiles enable row level security;
alter table public.dreams enable row level security;
alter table public.dream_jobs enable row level security;
alter table public.dream_scores enable row level security;

alter table public.profiles force row level security;
alter table public.dreams force row level security;
alter table public.dream_jobs force row level security;
alter table public.dream_scores force row level security;

grant usage on schema public to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select on public.dreams to authenticated;
grant select on public.dream_jobs to authenticated;
grant select, insert on public.dream_scores to authenticated;

grant all on public.profiles to service_role;
grant all on public.dreams to service_role;
grant all on public.dream_jobs to service_role;
grant all on public.dream_scores to service_role;

drop policy if exists "profiles are visible to owner" on public.profiles;
drop policy if exists "profiles are insertable by owner" on public.profiles;
drop policy if exists "profiles are updatable by owner" on public.profiles;
drop policy if exists "dreams are visible to owner" on public.dreams;
drop policy if exists "dreams are insertable by owner" on public.dreams;
drop policy if exists "dreams are updatable by owner" on public.dreams;
drop policy if exists "jobs are visible to owner" on public.dream_jobs;
drop policy if exists "scores are visible to owner" on public.dream_scores;
drop policy if exists "scores are insertable by owner" on public.dream_scores;

create policy "profiles are visible to owner"
on public.profiles for select
to authenticated
using ((select auth.uid()) = id);

create policy "profiles are insertable by owner"
on public.profiles for insert
to authenticated
with check ((select auth.uid()) = id);

create policy "profiles are updatable by owner"
on public.profiles for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "dreams are visible to owner"
on public.dreams for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "jobs are visible to owner"
on public.dream_jobs for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "scores are visible to owner"
on public.dream_scores for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "scores are insertable by owner"
on public.dream_scores for insert
to authenticated
with check (
  (select auth.uid()) = user_id
  and exists (
    select 1
    from public.dreams
    where dreams.id = dream_scores.dream_id
      and dreams.user_id = (select auth.uid())
  )
);

commit;
