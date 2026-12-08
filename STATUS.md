# PediPlace: project status

Shared notes so claude.ai, Claude Code and teammates work from the same page.
Update this file at the end of every change. Last updated: 2026-12-06.

## Where things live
- Code: GitHub `ranjani017/PediPlace`. Netlify project `pediplace-sjvg` builds the live site from
  `main`. Each pull request gets a Deploy Preview. The site is private for now.
- Public bot: the home page `/` (the older `/site-bot` link still works).
- Approved wording from Kate: `docs/approved-content.md`.
- Database and login: Supabase project `mjmegjfrdcwxggyshsfh`. Tables and access rules:
  `supabase/migrations/` (run each file once, in order). Form answers are saved by
  `netlify/functions/inquiry.ts`.
- Staff app: `/staff` (sign-in required).

## Done
- [x] Public site bot at `/site-bot`: four-option menu, links, medical redirect, fallback text
      (PR #1, merged).
- [x] Volunteer / in-kind interest form in the bot, saved to the Supabase `inquiries` table
      (tested on the live site).
- [x] Kate's approved content in the bot (PR #2).
- [x] Site bot polish: English / Español toggle turned on (Ranjani's call, before Angelica's
      review); Play for a Purpose "Upcoming event" banner with an "I'm interested" button that
      opens the form with Play for a Purpose selected (hides itself after April 11, 2027);
      typed questions answered from the approved text by keyword, with example questions
      under the welcome message. Insurance, eligibility and price questions still get the
      "contact PediPlace" fallback.
- [x] Volunteer & In-Kind answer shortened (Ranjani, Dec 2026): no Play for a
      Purpose dates (the event banner covers those); visitors are pointed to Shari or Angelica
      for getting involved and the latest fundraiser.
- [x] Interest form: "Play for a Purpose" removed from the interest-type choices (Ranjani, Dec 2026).
      The banner's "I'm interested" now opens the form with nothing pre-selected. Older inquiries
      with that interest still show normally in the staff app.
      Kate to confirm the new wording.
- [x] Outreach: approved emails can now be deleted (Delete button, with a confirmation) so the
      list doesn't keep growing. The author can delete their own; Shari and Angelica can delete
      any. Approved emails still can't be edited. **Needs `0004_delete_approved_drafts.sql` run
      in Supabase**, or the Delete button shows an error.
- [x] Supabase project created and set up: `0001_init.sql` run (old draft tables removed first),
      sign-ups off, first admin created, Netlify has the URL, publishable key and secret key.
- [x] Real staff login with Supabase on the live site, plus change password in Settings (PR #4).

## Next steps (one small PR each)
1. [x] AI fix: the Azure key moved into a staff-only server function (`/api/ai`,
       `netlify/functions/ai.ts`) using Kate's Internal Assistant prompt. The website no longer
       contains the key. On the public page the email buttons fall back to the ready-made
       template. (PR #5, merged; AI drafts tested on the live site.)
2. [x] Shared notes: `CLAUDE.md` and `STATUS.md` in the repo (PR #3, merged).
3. [x] Database tables with access rules: staff profiles and roles, inquiries (status), inquiry
       notes. Draft-email table moves to step 7. (PR #4, merged.)
4. [x] Real staff login with Supabase, replacing the hardcoded passwords. (Same PR.)
5. [x] Save form submissions through a server function. (Same PR.) Email alert to Angelica
       still to do, once we choose the email service.
6. [x] External Inquiries screen: list newest first, filter by status, change status, internal
       notes with author and time. Needs `0002_note_author_name.sql` run in Supabase (done).
       (PR #5, merged; status and notes tested on the live site.)
7. [x] Outreach / Draft Email: three proposed samples (`src/data/emailSamples.ts`), optional
       AI personalisation from approved facts only, edit, save, approve (locks the draft). The app
       never sends: staff open the approved email in their own email app. "Draft email" button
       on each inquiry. Needs `0003_outreach_drafts.sql` run in Supabase.
8. [x] Staff app follows Kate's sidebar: Dashboard (inquiry counts, new inquiries, drafts
       awaiting approval), External Inquiries, Outreach / Draft Email, Settings. Removed Recent
       Bot Leads and Partner sponsors. Shari asked us to delete the 25-funder list, so Donors &
       Funders and the old PediBot (Pediplace Interest Checker, IRS funder search) are removed
       too. The previous project's donor panels (97 donors, $542K, top donors) are back on
       the Dashboard below the inquiry overview, labelled "not yet confirmed by PediPlace"
       (Ranjani's choice for the demo; `DonorOverview.tsx`). Analytics
       left out for now: it repeated the Dashboard and External Inquiries counts. Add it back
       if Kate asks (her §3.4 lists counts by type and activity over time).
9. [x] New bot is the public home page; staff app moved to `/staff`; the old PediBot is no
       longer public. Demo script: `docs/demo-script.md`. Still to do: rehearse the demo.

## How we merge
- Netlify's free plan has 300 credits a month (cycle ends Dec 21); each merge to `main` costs a
  production deploy. Put several steps in one PR as separate commits, test its
  Deploy Preview, then merge it once.
- Next batch: step 7 onward, on `feature/outreach-drafts`.

## Forgot password (sign-in page)
- "Forgot password?" emails a one-time reset link (sent by Supabase) back to `/staff`, which
  asks for a new password. Code: `src/lib/auth.ts`, `SetNewPasswordPage.tsx`, `main.tsx`.
- Needs in Supabase -> Authentication -> URL Configuration: Site URL
  `https://pediplace-sjvg.netlify.app/staff`; Redirect URLs
  `https://pediplace-sjvg.netlify.app/staff`, `https://*--pediplace-sjvg.netlify.app/staff`,
  `http://localhost:4173/staff`.
- Supabase's built-in email only reaches members of the Supabase team and sends a few emails an
  hour. Before Shari and Angelica can use it, set up custom SMTP (Authentication -> Emails ->
  SMTP Settings) with a PediPlace-owned mailbox. Optionally edit the "Reset Password" email
  template to mention PediPlace.

## Waiting on people
- **Ranjani:** run `supabase/migrations/0002_note_author_name.sql` in Supabase before merging the
  External Inquiries PR. Add the other staff users (Authentication -> Users -> Add user ->
  Create new user, Auto Confirm), then set their role and name in `profiles`; give only Shari and
  Angelica inquiry access (`can_view_inquiries = true`). Turn Ranjani's inquiry access off after
  the demo.
- **Azure key:** for the demo we use the existing key (resource `financeops-azure-openai-backup`,
  a former teammate's account; Ranjani is asking them). Put it in Netlify as
  `AZURE_OPENAI_API_KEY` and `AZURE_OPENAI_ENDPOINT` (Secret, no `VITE_`) before merging the AI
  fix. After the demo: create a PediPlace-owned Azure OpenAI resource, swap those two values, and
  ask the former teammate to regenerate the old key (it is still in the git history).
- **Shari and Angelica (via Kate):** review the three proposed sample emails in
  `src/data/emailSamples.ts` (donation inquiry reply, thank-you, follow-up) and send edits.
- **Ranjani / PediPlace IT:** a PediPlace email account for sending staff password-reset emails
  (custom SMTP in Supabase); see "Forgot password" above.
- **Kate:** the Dashboard shows the previous team's donor data (97 donors, $542K, names and
  amounts). Is it current, and does PediPlace want staff to see it? If yes, move it into a
  staff-only Supabase table; if no, remove `DonorOverview.tsx`.
- **Kate:** we left out the Analytics page for now (it repeated the Dashboard); tell us if
  PediPlace wants it (inquiries by type, per week).
- **Kate:** confirm the address and hours (her document says both "confirmed" and "marked for
  confirmation").
- **Angelica:** review the Spanish text (now live). Lines to check are marked
  `TODO: Angelica to review Spanish` in `src/data/siteContent.ts`.
- **Before launch:** change the form alert email in `src/config/recipients.ts` to Angelica's.

## Known risks still live on the site
- The old Azure key is no longer in the live site's code, but it is still in the git history
  until the former teammate regenerates it.
- AI drafts can invent facts (a test draft claimed "over 30,000 visits"). Step 7 gives the AI only
  approved facts and placeholders; staff must check every draft before sending.
- Sponsor data (`src/data/sponsor*`) is still inside the staff app's website files (not loaded
  on the public page, but downloadable by someone who knows the file name): Settings exports
  it, and so do the Dashboard's donor panels. Move it into a staff-only Supabase table, or
  delete it, once Kate answers the donor-data question above.
