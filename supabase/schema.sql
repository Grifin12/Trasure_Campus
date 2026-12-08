-- ============================================================================
-- Ege'yi Keşfet — Supabase PostgreSQL + RLS + Realtime Şeması
-- Ege Üniversitesi Bornova Kampüsü 12 Aylık Hazine Avı
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Ortak updated_at tetikleyici fonksiyonu
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 2. Kullanıcı Profilleri (profiles)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique
    constraint profiles_ege_email_check
    check (lower(email) ~ '^[a-z0-9._-]+@(ogrenci\.ege\.edu\.tr|ege\.edu\.tr)$'),
  full_name text not null default 'Egeli Kaşif',
  faculty text not null default 'Mühendislik Fakültesi',
  role text not null default 'student'
    constraint profiles_role_check check (role in ('student', 'staff')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. Oyun Durumu (game_states)
-- ----------------------------------------------------------------------------
create table if not exists public.game_states (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  points integer not null default 0 check (points >= 0),
  total_earned_points integer not null default 0 check (total_earned_points >= 0),
  unlocked_location_ids text[] not null default '{}',
  completed_sub_task_ids text[] not null default '{}',
  sub_task_details jsonb not null default '{}'::jsonb,
  completed_months integer[] not null default '{}',
  unlocked_badge_ids text[] not null default '{}',
  awarded_streak_milestones integer[] not null default '{}',
  claimed_monthly_finales jsonb not null default '{}'::jsonb,
  claimed_rewards jsonb not null default '[]'::jsonb,
  selected_month integer not null default 1 check (selected_month between 1 and 12),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_game_states_updated_at on public.game_states;
create trigger trg_game_states_updated_at
  before update on public.game_states
  for each row
  execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. Puan Hareket Geçmişi (point_transactions)
-- ----------------------------------------------------------------------------
create table if not exists public.point_transactions (
  id text primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null
    constraint point_transactions_type_check
    check (type in ('riddle', 'subtask', 'month_bonus', 'streak_bonus', 'monthly_finale', 'reward_redeem')),
  points integer not null,
  title text not null,
  description text not null,
  month integer check (month between 1 and 12),
  location_id text,
  sub_task_id text,
  reward_id text,
  created_at timestamptz not null default now()
);

create index if not exists idx_point_transactions_user_created
  on public.point_transactions (user_id, created_at desc);

-- ----------------------------------------------------------------------------
-- 5. Kampüs Sohbet Mesajları (chat_messages)
-- ----------------------------------------------------------------------------
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  channel_id text not null
    constraint chat_messages_channel_check
    check (channel_id in ('general', 'faculty', 'guide')),
  user_id uuid references public.profiles(id) on delete set null,
  sender_name text not null,
  sender_faculty text not null,
  is_bot boolean not null default false,
  text text not null check (char_length(trim(text)) > 0),
  reactions jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_chat_messages_channel_created
  on public.chat_messages (channel_id, sender_faculty, created_at asc);

-- ----------------------------------------------------------------------------
-- 6. Liderlik & Fakülte Sıralaması Görünümleri (Views)
-- ----------------------------------------------------------------------------
create or replace view public.leaderboard_view as
select
  p.id,
  p.full_name,
  p.faculty,
  coalesce(gs.total_earned_points, 0) as points,
  case
    when coalesce(gs.total_earned_points, 0) >= 2800 then 6
    when coalesce(gs.total_earned_points, 0) >= 1950 then 5
    when coalesce(gs.total_earned_points, 0) >= 1250 then 4
    when coalesce(gs.total_earned_points, 0) >= 700 then 3
    when coalesce(gs.total_earned_points, 0) >= 300 then 2
    else 1
  end as level,
  coalesce(array_length(gs.completed_months, 1), 0) as completed_months
from public.profiles p
left join public.game_states gs on gs.user_id = p.id
order by points desc, p.created_at asc;

create or replace view public.faculty_standings_view as
select
  p.faculty,
  coalesce(sum(gs.total_earned_points), 0)::integer as points,
  count(p.id)::integer as student_count,
  rank() over (order by coalesce(sum(gs.total_earned_points), 0) desc)::integer as rank
from public.profiles p
left join public.game_states gs on gs.user_id = p.id
group by p.faculty
order by points desc;

-- ----------------------------------------------------------------------------
-- 7. Yeni Kullanıcı Otomatik Profil + Başlangıç Oyun Durumu Tetikleyicisi
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  normalized_email text;
  derived_role text;
  derived_name text;
  derived_faculty text;
begin
  normalized_email := lower(coalesce(new.email, ''));
  if normalized_email !~ '^[a-z0-9._-]+@(ogrenci\.ege\.edu\.tr|ege\.edu\.tr)$' then
    raise exception 'Yalnızca @ogrenci.ege.edu.tr veya @ege.edu.tr adresleri kabul edilir.';
  end if;

  if normalized_email like '%@ege.edu.tr' then
    derived_role := 'staff';
  else
    derived_role := 'student';
  end if;

  derived_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(normalized_email, '@', 1));
  derived_faculty := coalesce(nullif(trim(new.raw_user_meta_data ->> 'faculty'), ''), 'Mühendislik Fakültesi');

  insert into public.profiles (id, email, full_name, faculty, role)
  values (new.id, normalized_email, derived_name, derived_faculty, derived_role)
  on conflict (id) do nothing;

  insert into public.game_states (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 8. Row Level Security (RLS) Politikaları
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.game_states enable row level security;
alter table public.point_transactions enable row level security;
alter table public.chat_messages enable row level security;

-- profiles: Her oturum açmış kullanıcı liderlik için okuyabilir, yalnızca kendi profilini güncelleyebilir
drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated"
  on public.profiles for select
  to authenticated
  using (true);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- game_states: Liderlik görünümleri için okuma açık (hassas veri yok), yazma yalnızca kullanıcıya ait
drop policy if exists "game_states_select_authenticated" on public.game_states;
create policy "game_states_select_authenticated"
  on public.game_states for select
  to authenticated
  using (true);

drop policy if exists "game_states_insert_own" on public.game_states;
create policy "game_states_insert_own"
  on public.game_states for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "game_states_update_own" on public.game_states;
create policy "game_states_update_own"
  on public.game_states for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- point_transactions: Kullanıcı yalnızca kendi puan işlemlerini görebilir ve ekleyebilir
drop policy if exists "point_transactions_select_own" on public.point_transactions;
create policy "point_transactions_select_own"
  on public.point_transactions for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "point_transactions_insert_own" on public.point_transactions;
create policy "point_transactions_insert_own"
  on public.point_transactions for insert
  to authenticated
  with check (auth.uid() = user_id);

-- chat_messages: Oturum açmış kullanıcılar mesajları okuyabilir, kendi mesajını gönderebilir ve reaksiyon güncelleyebilir
drop policy if exists "chat_messages_select_authenticated" on public.chat_messages;
create policy "chat_messages_select_authenticated"
  on public.chat_messages for select
  to authenticated
  using (true);

drop policy if exists "chat_messages_insert_own" on public.chat_messages;
create policy "chat_messages_insert_own"
  on public.chat_messages for insert
  to authenticated
  with check (auth.uid() = user_id or (is_bot = true and user_id is null));

drop policy if exists "chat_messages_update_reactions" on public.chat_messages;
create policy "chat_messages_update_reactions"
  on public.chat_messages for update
  to authenticated
  using (true)
  with check (true);

-- ----------------------------------------------------------------------------
-- 9. Supabase Realtime Yayını
-- ----------------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'chat_messages'
  ) then
    alter publication supabase_realtime add table public.chat_messages;
  end if;
end $$;
