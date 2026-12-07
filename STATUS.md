# PediPlace: project status

Shared notes so claude.ai, Claude Code and teammates work from the same page.
Update this file at the end of every change. Last updated: 2026-12-06.

## Where things live
- Code: GitHub `ranjani017/PediPlace`. Netlify project `pediplace-sjvg` builds the live site from
  `main`. Each pull request gets a Deploy Preview. The site is private for now.
- Public bot: `/site-bot`. The old PediBot and staff pages are still at `/`.
- Approved wording from Kate: `docs/approved-content.md`.
- Database and login: Supabase project `mjmegjfrdcwxggyshsfh`. Tables and access rules:
  `supabase/migrations/` (run each file once, in order). Form answers are saved by
  `netlify/functions/inquiry.ts`.
- Staff app: tap the logo 5 times on `/` to sign in. External Inquiries is in the sidebar.

## Done
- [x] Public site bot at `/site-bot`: four-option menu, links, medical redirect, fallback text
      (PR #1, merged).
- [x] Volunteer / in-kind interest form in the bot, saved to the Supabase `inquiries` table
      (tested on the live site).
- [x] Kate's approved content in the bot; Spanish hidden until Angelica reviews it (PR #2).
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
8. [ ] Donors & Funders (read-only 25-funder list) and Analytics.
9. [ ] Make the new bot the public home page, move the old PediBot behind login, rehearse the demo.

## How we merge
- Netlify's free plan has 300 credits a month (cycle ends Dec 21); each merge to `main` costs a
  production deploy. Put several steps in one PR as separate commits, test its
  Deploy Preview, then merge it once.
- Next batch: step 7 onward, on `feature/outreach-drafts`.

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
- **Kate:** confirm the address and hours (her document says both "confirmed" and "marked for
  confirmation"); send the reviewed 25-funder list.
- **Angelica:** review the Spanish text, then set `SPANISH_ENABLED = true`.
- **Before launch:** change the form alert email in `src/config/recipients.ts` to Angelica's.

## Known risks still live on the site
- The old Azure key is no longer in the live site's code, but it is still in the git history
  until the former teammate regenerates it.
- AI drafts can invent facts (a test draft claimed "over 30,000 visits"). Step 7 gives the AI only
  approved facts and placeholders; staff must check every draft before sending.
- Staff pages other than login still read browser storage and bundled sponsor data; only the
  database tables are protected so far.
- Sponsor data ships in the public website files until it moves into Supabase.
