# PediPlace demo script

About 10 minutes. Two parts: what a visitor sees, then what staff see.
Live site: https://pediplace-sjvg.netlify.app/ (public) and `/staff` (staff app).

## Before the demo (the day before)

- [ ] The latest PR is merged and the live site shows the new bot at `/`.
- [ ] Sign in at `/staff` once to check your password works. Use a strong password, not a test one.
- [ ] Submit one fresh, made-up volunteer form (fake name, `example.com` email) so there is a
      "New" inquiry to show. Never use a real person's details.
- [ ] Try "Draft with AI" once so you know it answers (Azure key in Netlify).
- [ ] Close other browser tabs; zoom the browser to 110–125% so the room can read it.
- [ ] Have this script open on a second screen or printed.

## Part 1: the public assistant (3 minutes)

Open https://pediplace-sjvg.netlify.app/

1. **"This is what a visitor sees."** Point out the four options Kate approved: Learn About
   PediPlace, Donate, Volunteer & In-Kind Support, Contact / Ask a Question, and the
   **Upcoming event** banner for Play for a Purpose (it hides itself after the event).
   Click an example question such as **What are your hours?** to show typed questions work.
2. **Learn About PediPlace**: approved wording only, with a link to the official website.
3. **Donate**: goes straight to PediPlace's secure donation page. No amounts or donor names are shown.
4. **Volunteer & In-Kind Support**: current needs, "all donated items must be new", Play for a
   Purpose dates. Open the interest form and submit it with made-up details.
   *Say:* "This goes straight into a secure database. Only Shari and Angelica can see it."
5. **Type a medical question** (e.g. "my child has a fever, what should I do?").
   *Say:* "It never gives medical advice; it points families to PediPlace or a doctor."
6. **Type something it doesn't know** (e.g. "do you have a summer camp?").
   *Say:* "If the answer isn't in the approved content, it says so and offers to connect them
   with staff. It never guesses hours, prices or eligibility."

Click **ESP** at the top right to show the Spanish version, then switch back to **EN**.

## Part 2: the staff app (6 minutes)

Open `/staff` and sign in.

1. **Dashboard**: new inquiries, in progress, awaiting follow-up, completed, and email drafts
   waiting for approval. *Say:* "This is the first thing Shari or Angelica sees each morning."
2. **External Inquiries**: open the form you just submitted.
   - Change the status to **In Progress**.
   - Add a note, e.g. "Called, left a voicemail." Point out the name and time on the note.
   *Say:* "Notes can't be edited or deleted, so there's a clear history. Only Shari and
   Angelica have access; other staff see a 'no access' message."
3. **Draft email** (button on the inquiry): opens Outreach with the follow-up sample, the
   person's name, interest and date already filled in.
   - Type a confirmed detail in the AI box (e.g. "can drop off items any weekday morning")
     and press **Draft with AI**.
   - Edit a sentence by hand.
   *Say:* "The AI only uses PediPlace's approved facts. Staff check every word."
   - Press **Approve…** and read the confirmation aloud.
   *Say:* "Nothing is ever sent automatically. After approval it's locked, and staff send it
   from their own email." Click **Open in my email app** to show it, then close the email
   without sending.

## Part 3: wrap-up (1 minute)

- Security: staff sign-in with individual accounts; database rules decide who sees what; no
  passwords or keys in the website code; no patient information anywhere.
- Optional, one sentence: "The previous team also built a lookup of public IRS 990 data on
  foundations. Since Shari writes PediPlace's grants herself, we've left it out, but it can come
  back if it would ever help her research."
- Waiting on PediPlace: Shari and Angelica's edits to the
  three sample emails, Angelica's review of the Spanish wording, Kate confirming address and hours.

## If something goes wrong

- **"Draft with AI" fails:** say "the AI service is busy", press **Reset to sample** and carry
  on. The samples work without AI.
- **Form doesn't submit:** show the inquiry you submitted the day before instead.
- **Sign-in fails:** check caps lock; if needed, an admin can reset the password in Supabase.

## After the demo

- Discard or ignore the test drafts and mark the test inquiries **Completed**.
- Turn off Ranjani's inquiry access (`can_view_inquiries = false`) once Shari and Angelica have accounts.
