# PediPlace: project status

Shared notes so claude.ai, Claude Code and teammates work from the same page.
Update this file at the end of every change. Last updated: 2026-12-06.

## Where things live
- Code: GitHub `ranjani017/PediPlace`. Netlify project `pediplace-sjvg` builds the live site from
  `main`. Each pull request gets a Deploy Preview. The site is private for now.
- Public bot: `/site-bot`. The old PediBot and staff pages are still at `/`.
- Approved wording from Kate: `docs/approved-content.md`.
- Database and login: Supabase project `mjmegjfrdcwxggyshsfh` (created; no tables yet).

## Done
- [x] Public site bot at `/site-bot`: four-option menu, links, medical redirect, fallback text
      (PR #1, merged).
- [x] Volunteer / in-kind interest form in the bot. It checks the answers but **does not save them
      yet** (it only logs them in the browser).
- [x] Kate's approved content in the bot; Spanish hidden until Angelica reviews it (PR #2).
- [x] Supabase project created. Netlify has `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.

## Next steps (one small PR each)
1. [ ] AI fix: move the Azure key into a server function (`/api/ai`) using Kate's Internal
       Assistant prompt. Code is written and saved aside (git stash on `feature/ai-function`).
2. [ ] Shared notes: `CLAUDE.md` and `STATUS.md` in the repo (this change).
3. [ ] Database tables with access rules: staff roles, inquiries (status and notes), draft emails.
4. [ ] Real staff login with Supabase, replacing the hardcoded passwords.
5. [ ] Save form submissions through a server function. Email alert to Angelica only.
6. [ ] External Inquiries screen: statuses and internal notes.
7. [ ] Outreach / Draft Email: samples, AI draft, edit, approve. Nothing sends automatically.
8. [ ] Donors & Funders (read-only 25-funder list) and Analytics.
9. [ ] Make the new bot the public home page, move the old PediBot behind login, rehearse the demo.

## Waiting on people
- **Ranjani:** merge PR #2; turn off public sign-ups in Supabase; add `SUPABASE_SERVICE_ROLE_KEY`
  to Netlify before step 5.
- **Azure key (this week):** the current key belongs to a resource named
  `financeops-azure-openai-backup` on a former teammate's account and is exposed in the code.
  Create a PediPlace-owned Azure OpenAI resource, put its key and endpoint in Netlify
  (`AZURE_OPENAI_API_KEY`, `AZURE_OPENAI_ENDPOINT`), and ask the former teammate to regenerate or
  delete the old key.
- **Kate:** confirm the address and hours (her document says both "confirmed" and "marked for
  confirmation"); send the reviewed 25-funder list.
- **Angelica:** review the Spanish text, then set `SPANISH_ENABLED = true`.
- **Before launch:** change the form alert email in `src/config/recipients.ts` to Angelica's.

## Known risks still live on the site
- The old Azure key is in the live site's code until step 1 is merged and the key is regenerated.
- Staff login uses hardcoded passwords until step 4.
- Sponsor data ships in the public website files until it moves into Supabase.
