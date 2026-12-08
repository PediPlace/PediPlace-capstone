# PediPlace: build spec for Claude Code

PediPlace is a Lewisville, TX pediatric nonprofit serving uninsured and Medicaid/CHIP children.
This app is a donor/volunteer web app with an admin dashboard. We are hardening it and adding
two AI assistants. **Read this file and `STATUS.md` before changing anything.**

## Stack
React 18 + TypeScript + Vite + Tailwind, hosted on Netlify. Supabase (Postgres + Auth) for data.
Azure OpenAI for the assistants, called only from Netlify Functions. EmailJS for email (for now).

## Hard rules (never break these)
1. **No secrets in the browser.** Anything prefixed `VITE_` is public. API keys, passwords and the
   Supabase service-role key live only in Netlify environment variables and are read in
   `netlify/functions/*`. If you see a key in `src/`, move it.
2. **No real patient or child health information in the app or in prompts.** The assistants give
   general clinic information only, never medical advice or diagnosis.
3. **Every table has Row Level Security.** Roles: `admin`, `team`, `viewer` (`profiles.role`).
   Public visitors never read or write tables directly; the site bot goes through a Netlify Function.
4. **Humans approve outbound messages.** The donor bot only creates drafts
   (`outreach_drafts.status = 'draft'`). A staff member approves before anything is sent.
5. **The site bot answers only from approved content** (`content.approved = true`). If the answer
   is not there, it says so and offers to connect the visitor with staff. It never guesses
   hours, eligibility, prices or addresses.
6. Match existing code style. (The old PediBot, `DonorDiscovery.tsx`, was removed in Dec 2026.)

## Sponsor decisions (Kate, Dec 2026): these override the plan below where they conflict
Full text: `docs/approved-content.md`. If that file and the code disagree, that file wins.
- Public bot text comes only from `docs/approved-content.md` (in code: `src/data/siteContent.ts`).
  Phone 469-322-3660. Never show donor names, totals, pipeline data or internal notes publicly.
- Public menu: Learn About PediPlace, Donate, Volunteer & In-Kind Support, Contact / Ask a Question.
- Spanish: Kate asked for Angelica Olvera to review it before publishing. Ranjani turned the
  toggle on (`SPANISH_ENABLED = true`, Dec 2026) before that review; apply Angelica's edits when they arrive.
- Typed questions are matched by keyword to approved answers (`src/utils/siteQuestions.ts`, no AI).
  Insurance, eligibility and price questions always get the fallback.
- Play for a Purpose shows as a dated "Upcoming event" banner (`UPCOMING_EVENT`), hidden after the event day.
- The volunteer / in-kind form saves to an **inquiries** table (fields and timestamp). This replaces
  "leads" in the plan below. Email alert goes to Angelica only; only Shari Markey and Angelica can
  see inquiries. Statuses: New, In Progress, Follow-Up Needed, Completed, plus internal notes.
- Staff app: dashboard after login, then sidebar: External Inquiries, Outreach / Draft Email.
  Kate also listed Analytics; Ranjani left it out for now (Dec 2026)
  because it repeated the Dashboard and External Inquiries counts. Add it back only if asked.
- **No donor pipeline** (no Cold -> Contacted -> Responded -> Awarded stages, no prospecting).
- **No funder list (Shari, Dec 2026):** the previous team's 25-funder list didn't come from her;
  many don't fit or already fund PediPlace through her grants. "We do not need them at all."
  So the Donors & Funders page, the funder list and the old PediBot / IRS funder search were
  removed. Don't add funder prospecting back unless PediPlace asks.
- Draft emails start from the three samples (donation inquiry reply, thank-you, follow-up),
  stay editable, and are never sent without explicit staff approval.
- AI system prompts: use the External and Internal Assistant prompts in section 2.5 of
  `docs/approved-content.md` word for word.

## Working agreement
- Explain changes in plain language. Ask before every commit and push.
- One small PR per step. Check the Netlify Deploy Preview before merging to `main`
  (Netlify builds the live site from `main`).
- Update `STATUS.md` at the end of every change.
- `npm run typecheck` has 4 errors that existed before this work, all in the unused
  `SystemInterface.tsx` / `SystemsList.tsx` (was 25 before old pages were removed). Compare
  against that baseline; do not add new ones.

## Current state (as of Nov 2026), known problems to fix
- Login is client-side with hardcoded passwords and an email allowlist in
  `src/components/LoginPage.tsx`. Replace with Supabase Auth.
- Azure OpenAI key has a hardcoded fallback in `src/utils/geminiApi.ts` and is in `.env.example`
  history. **Rotate the key**, then remove the fallback and call a Netlify Function instead.
- ~~Leads, pipeline and outreach counts in per-browser `localStorage`~~: done, the old PediBot
  that kept them was removed; inquiries and drafts are in Supabase.
- Sponsor data (`src/data/sponsors*.json`, `sponsorData.ts`) ships in the public bundle. Move to
  the `sponsors` table, readable by staff only.
- ~~Admin email hardcoded in `src/utils/emailService.ts`~~: done, file removed with the old PediBot.
- `src/components/SymptomChecker.tsx` and `@google/generative-ai` are unused. Do not extend them.
- ~~Curated funders list~~: removed at Shari's request (see Sponsor decisions).

## Target architecture
```
Public site (React) ──► Netlify Function /api/site-bot ──► Azure OpenAI
                                   │  (reads approved `content`, writes `leads` via service role)
Staff app (React, Supabase Auth) ──► Supabase (RLS) ; ──► Netlify Function /api/donor-bot ──► Azure OpenAI
```
Schema: `supabase/migrations/` (so far profiles, inquiries, inquiry_notes, outreach_drafts). Add a new numbered
file for each change; never edit one that has already been run in Supabase.

## Phases (do them in order; one PR-sized change at a time)
**Phase 0, secure foundation**
1. Rotate the exposed Azure key; create a PediPlace-owned Azure OpenAI resource.
2. Create the Supabase project, run `0001_init.sql`, disable public sign-ups, create the first admin.
3. Add `src/lib/supabase.ts` (anon client). Replace `LoginPage` with Supabase Auth email sign-in;
   role comes from `profiles`.
4. Add `netlify/functions/ai.ts`: one server-side entry point that holds the Azure key.
   Point `sendChatMessage` at it. Delete the hardcoded key fallback.

**Phase 1, data off localStorage**
5. Leads: `saveLead` calls a Netlify Function that inserts into `leads`.
6. Pipeline and outreach counts: read and write Supabase tables.
7. Sponsors: import JSON into `sponsors`, delete the JSON from `src/data`.

**Phase 2, external site bot** (Ask / Donate / Volunteer / Care info; English and Spanish)
- Version 1 puts all approved `content` rows in the prompt. No vector search yet.
- Lead capture reuses the existing PediBot flow, saved through the function.

**Phase 3, internal donor bot**
- Input: a pipeline funder plus IRS 990 facts (ProPublica API). Output: a draft email.
- Add a self-check pass (draft, critique against the fundraising prompt, revise), then store as
  `draft`. Approve-before-send in the UI.

## Commands
`npm run dev`, `npm run build`, `npm run typecheck`, `npm run lint`. Run `typecheck` and
`build` before saying a change is done.

## Done means
Typecheck and build pass; no new secrets in `src/` or `dist/` (grep the build output); behavior
tested by hand in the browser; the change is small enough to review in one sitting.
