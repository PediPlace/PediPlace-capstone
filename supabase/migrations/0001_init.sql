-- PediPlace: first database setup (staff profiles and public inquiries).
-- Run once in Supabase: SQL Editor -> New query -> paste this file -> Run.
--
-- Rules (see CLAUDE.md and docs/approved-content.md):
--   * Every table has Row Level Security (RLS) turned on.
--   * The public never reads or writes tables directly. The site bot's form is saved by the
--     Netlify Function netlify/functions/inquiry.ts using the service-role key.
--   * Only staff with profiles.can_view_inquiries = true (Shari and Angelica) can see inquiries.
--   * No patient or child health information is stored here.

-- ── Staff profiles ──────────────────────────────────────────────────────────────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role text not null default 'viewer' check (role in ('admin', 'team', 'viewer')),
  can_view_inquiries boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- A profile is created automatically when an admin adds a user in Supabase Auth.
-- New users start as 'viewer' without inquiry access; an admin raises that by hand.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, coalesce(new.email, ''), coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Helpers used by the access rules. "security definer" lets them read profiles without
-- tripping over the profiles table's own rules.
create function public.my_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.profiles where id = auth.uid();
$$;

create function public.can_view_inquiries()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select can_view_inquiries from public.profiles where id = auth.uid()), false);
$$;

-- Staff read their own profile; admins read all. Only admins change profiles, so nobody
-- can raise their own role. Profiles are added by the trigger above, never by the app.
create policy "profiles: read own, admins read all"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.my_role()) = 'admin');

create policy "profiles: admins update"
  on public.profiles for update to authenticated
  using ((select public.my_role()) = 'admin')
  with check ((select public.my_role()) = 'admin');

revoke all on public.profiles from anon;
revoke insert, delete on public.profiles from authenticated;

-- ── Public inquiries (volunteer / in-kind interest form) ────────────────────────────────
-- Fields from docs/approved-content.md §2.3. Statuses from §3.1.
create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 254),
  phone text not null check (char_length(phone) between 1 and 30),
  organization text not null default '' check (char_length(organization) <= 150),
  interest_type text not null
    check (interest_type in ('volunteering', 'in_kind', 'play_for_a_purpose', 'clinical', 'other')),
  description text not null check (char_length(description) between 1 and 500),
  additional text not null default '' check (char_length(additional) <= 500),
  language text not null default 'en' check (language in ('en', 'es')),
  status text not null default 'new'
    check (status in ('new', 'in_progress', 'follow_up_needed', 'completed')),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id)
);

create index inquiries_created_at_idx on public.inquiries (created_at desc);

alter table public.inquiries enable row level security;

create policy "inquiries: inquiry staff read"
  on public.inquiries for select to authenticated
  using ((select public.can_view_inquiries()));

create policy "inquiries: inquiry staff update"
  on public.inquiries for update to authenticated
  using ((select public.can_view_inquiries()))
  with check ((select public.can_view_inquiries()));

-- Staff may change only the status. New rows come only from the Netlify Function
-- (service role, which bypasses these rules). Nobody deletes from the app.
revoke all on public.inquiries from anon;
revoke insert, update, delete on public.inquiries from authenticated;
grant update (status) on public.inquiries to authenticated;

create function public.stamp_inquiry_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end;
$$;

create trigger inquiries_stamp_update
  before update on public.inquiries
  for each row execute function public.stamp_inquiry_update();

-- ── Internal notes on inquiries ─────────────────────────────────────────────────────────
-- Notes are kept as a history (who wrote what, when) and are never edited or deleted.
create table public.inquiry_notes (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.inquiries (id) on delete cascade,
  author_id uuid not null default auth.uid() references auth.users (id),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index inquiry_notes_inquiry_idx on public.inquiry_notes (inquiry_id, created_at);

alter table public.inquiry_notes enable row level security;

create policy "inquiry_notes: inquiry staff read"
  on public.inquiry_notes for select to authenticated
  using ((select public.can_view_inquiries()));

create policy "inquiry_notes: inquiry staff add own"
  on public.inquiry_notes for insert to authenticated
  with check ((select public.can_view_inquiries()) and author_id = (select auth.uid()));

revoke all on public.inquiry_notes from anon;
revoke update, delete on public.inquiry_notes from authenticated;
