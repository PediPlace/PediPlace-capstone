-- PediPlace: saved email drafts for Outreach / Draft Email (docs/approved-content.md §3.3).
-- Run once in Supabase after 0002: SQL Editor -> New query -> paste this file -> Run.
--
-- Rules:
--   * Nothing here sends email. A draft is either 'draft' (editable) or 'approved' (locked).
--     After approval, staff send it themselves from their own email.
--   * Staff (admin or team role) create drafts. Each draft is visible to its author, and to
--     staff with inquiry access (Shari and Angelica), who handle donor follow-up.
--   * Only staff with inquiry access can link a draft to an inquiry, because the draft then
--     holds that person's contact details.
--   * No patient information in drafts.

create table public.outreach_drafts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  created_by uuid not null default auth.uid() references auth.users (id),
  author_name text not null default '',
  sample text not null check (sample in ('donation_inquiry_reply', 'thank_you', 'follow_up')),
  inquiry_id uuid references public.inquiries (id) on delete set null,
  recipient_name text not null default '' check (char_length(recipient_name) <= 100),
  recipient_email text not null default '' check (char_length(recipient_email) <= 254),
  subject text not null default '' check (char_length(subject) <= 200),
  body text not null check (char_length(body) between 1 and 10000),
  status text not null default 'draft' check (status in ('draft', 'approved')),
  updated_at timestamptz not null default now(),
  approved_by uuid references auth.users (id),
  approved_at timestamptz
);

create index outreach_drafts_created_at_idx on public.outreach_drafts (created_at desc);

alter table public.outreach_drafts enable row level security;

create policy "outreach_drafts: author or inquiry staff read"
  on public.outreach_drafts for select to authenticated
  using (created_by = (select auth.uid()) or (select public.can_view_inquiries()));

create policy "outreach_drafts: staff add own"
  on public.outreach_drafts for insert to authenticated
  with check (
    (select public.my_role()) in ('admin', 'team')
    and created_by = (select auth.uid())
    and status = 'draft'
    and (inquiry_id is null or (select public.can_view_inquiries()))
  );

-- Only unapproved drafts can change; approving locks them (the row then fails "using").
create policy "outreach_drafts: edit while draft"
  on public.outreach_drafts for update to authenticated
  using (
    status = 'draft'
    and (created_by = (select auth.uid()) or (select public.can_view_inquiries()))
  )
  with check (
    (created_by = (select auth.uid()) or (select public.can_view_inquiries()))
    and (inquiry_id is null or (select public.can_view_inquiries()))
  );

create policy "outreach_drafts: author discards own draft"
  on public.outreach_drafts for delete to authenticated
  using (status = 'draft' and created_by = (select auth.uid()));

-- Column-level rights: the app can't set authors, timestamps or approval details.
revoke all on public.outreach_drafts from anon;
revoke insert, update on public.outreach_drafts from authenticated;
grant insert (sample, inquiry_id, recipient_name, recipient_email, subject, body)
  on public.outreach_drafts to authenticated;
grant update (recipient_name, recipient_email, subject, body, status)
  on public.outreach_drafts to authenticated;

-- Fills in the author, the time, and who approved it and when.
create function public.stamp_outreach_draft()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.created_by := auth.uid();
    new.author_name := coalesce(
      (select coalesce(nullif(full_name, ''), email) from public.profiles where id = auth.uid()),
      ''
    );
  end if;
  new.updated_at := now();
  if new.status = 'approved' and (tg_op = 'INSERT' or old.status <> 'approved') then
    new.approved_by := auth.uid();
    new.approved_at := now();
  end if;
  return new;
end;
$$;

create trigger outreach_drafts_stamp
  before insert or update on public.outreach_drafts
  for each row execute function public.stamp_outreach_draft();
