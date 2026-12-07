-- PediPlace: show who wrote each internal note on an inquiry.
-- Run once in Supabase after 0001_init.sql: SQL Editor -> New query -> paste this file -> Run.
--
-- Staff can read only their own profile, so the app can't look up a colleague's name.
-- Instead each note keeps its author's name, filled in by the database when the note is
-- saved (the app can't set or fake it). Notes still can't be edited or deleted.

alter table public.inquiry_notes add column author_name text not null default '';

create function public.stamp_note_author()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.author_name := coalesce(
    (select coalesce(nullif(full_name, ''), email) from public.profiles where id = auth.uid()),
    ''
  );
  return new;
end;
$$;

create trigger inquiry_notes_stamp_author
  before insert on public.inquiry_notes
  for each row execute function public.stamp_note_author();
