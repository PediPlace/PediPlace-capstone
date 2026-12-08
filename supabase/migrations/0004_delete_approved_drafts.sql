-- PediPlace: let staff delete approved email drafts too, so the Outreach list doesn't keep growing.
-- Run once in Supabase after 0003: SQL Editor -> New query -> paste this file -> Run.
--
-- Before: only the author could delete, and only while the draft was unapproved.
-- Now:    the author can delete their own draft, approved or not, and staff with inquiry
--         access (Shari and Angelica) can delete any draft.
-- Approved drafts still can't be edited. Deleting one doesn't unsend anything: the app never
-- sends email, staff send it from their own inbox.

drop policy "outreach_drafts: author discards own draft" on public.outreach_drafts;

create policy "outreach_drafts: author or inquiry staff delete"
  on public.outreach_drafts for delete to authenticated
  using (created_by = (select auth.uid()) or (select public.can_view_inquiries()));
