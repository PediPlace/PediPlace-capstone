# PediPlace: Approved Content & Build Handoff

> Source: "PediPlace Approved Content and Build Handoff.docx" from Kate, received 2026-12-05.
> Converted to Markdown without changing the wording. This is the reference for all public bot text.
> If this file and the code disagree, this file wins; update the code.

External Assistant + Internal Assistant | Working implementation document

## 1. Overall product structure

Build two separate experiences. They may share Supabase/backend infrastructure, but must have distinct users, permissions, and user experiences.

- External Assistant: public-facing for donors, volunteers, supporters, and the general public.
- Internal Assistant: staff-only workspace for reviewing inquiries, managing follow-ups, and supporting donor/funder-related work.
- Ranjani has reported that Supabase login configuration is in place, with individual staff credentials and a PediPlace login option. Do not hardcode usernames or passwords.
- The External Assistant must never expose internal donor/funder records, internal notes, donation amounts/totals, pipeline information, or patient data.
- The External Assistant is not a medical advice tool. It must not answer medical questions or questions about an individual child's health.

## 2. External Assistant

Purpose: help visitors learn about PediPlace, find the donation pathway, express interest in volunteering or providing in-kind support, and contact PediPlace or ask a general organizational question.

### Main menu — four options

- Learn About PediPlace
- Donate
- Volunteer & In-Kind Support
- Contact / Ask a Question
- Provide an English / Español toggle if bilingual support is ready. Angelica Olvera is the designated Spanish-language reviewer. Do not publish unreviewed machine translations.

### 2.1 Learn About PediPlace

Build instruction: link visitors to the official website and provide a concise approved overview. Do not recreate the full website or provide medical/patient-specific information.

Suggested public-facing copy based on sponsor-provided facts:

PediPlace is a nonprofit pediatric healthcare organization that has served children and families across North Texas for more than 32 years. PediPlace provides a medical home for children, including children from low-income families who might otherwise go without care or unnecessarily rely on emergency rooms. PediPlace is the only organization of its type, size, and scope in North Texas that is not affiliated with a hospital system, and it is one of the few clinics in North Texas that accepts Foster Care Medicaid.

- Official website: https://www.pediplace.org/
- Do not add statistics, program claims, or eligibility promises unless they appear in approved content or current official website content.

### 2.2 Donate

Build instruction: provide a brief explanation and link directly to PediPlace's approved donation page. Never show donor names, individual giving history, internal fundraising totals, or other confidential information.

Suggested display copy (use as the initial version):

- Donation link (confirmed): https://www.pediplace.org/get-involved.

Your support helps PediPlace make quality pediatric healthcare accessible to children and families across North Texas. To make a donation, please use PediPlace's secure donation page.

### 2.3 Volunteer & In-Kind Support

Sponsor-confirmed information:

- Current volunteer needs are primarily in-kind donations and help with the Spring fundraiser; PediPlace does not currently have regular volunteer opportunities inside the clinic.
- All items donated to PediPlace must be NEW. Display this clearly before a user submits an in-kind interest form.
- People should submit their interest; they should not select or commit to a specific item through the bot.
- Do not add holiday toys as a permanent menu option or advertise them as a current need in the initial launch. The need is seasonal and should only be displayed if PediPlace supplies an updated priority.
- Clinical volunteering information remains current: NP, MA, and PA students seeking clinical hours may contact Cassandra Singleton, Director of Clinical Operations, at Cassandra.singleton@pediplace.org. Do not imply that general clinic volunteering is available.

#### Play for a Purpose

- Event date: April 11, 2027.
- Volunteer-interest deadline: March 12, 2027.
- Interested volunteers must submit requests by March 12, 2027, to Shari Markey (Shari.Markey@pediplace.org) or Angelica Olvera (Angelica.Olvera@pediplace.org).
- No calendar or appointment-booking feature is needed. Collect interest and route it to staff. Keep Play for a Purpose details as editable, date-specific content rather than a permanent menu option.

#### Volunteer / in-kind interest form

PediPlace confirmed that the proposed fields are appropriate. Implement:

- Full name
- Email address
- Phone number
- Organization / school (optional)
- Interest type (volunteering, in-kind donation, Play for a Purpose, clinical volunteering, other)
- Area of interest / general description of intended support
- Additional information (optional)

Display this notice before in-kind form submission:

Please note: All items donated to PediPlace must be new. Submitting this form expresses your interest; PediPlace staff will follow up with you about next steps.

On submission:

1. Save the submitted fields and timestamp in the shared database.
1. Send the visitor a confirmation that their interest was received. Do not promise a response time unless PediPlace supplies one.
1. Send an inquiry alert to Angelica.Olvera@pediplace.org only.
1. Make the inquiry visible in the Internal Assistant to both Shari and Angelica (authorized staff only).
1. Allow authorized staff to update follow-up status and add internal notes.

| Access restriction: Only Shari and Angelica should have access to these inquiries. Do not expose inquiry contact details publicly or to unauthorized users. |
| --- |

### 2.4 Contact / Ask a Question

Combine Contact and Ask a Question into one menu option, as Ranjani proposed.

Sponsor-provided preferred contact details:

- Preferred phone number (use this number throughout the External Assistant): 469-322-3660.
- Email: shari.markey@pediplace.org.
- Visit policy: visits are by appointment. Shari said visitors should contact her by email.

PediPlace's public-facing address and hours have been confirmed as correct:

- Address: Park Lane Village, 502 S. Old Orchard Lane, #126, Lewisville, TX 75067.
- Website-listed hours: Monday–Friday, 8:00 a.m.–5:00 p.m.; open until 8:00 p.m. on Tuesdays; closed for lunch 12:30–1:30 p.m.

General-question fallback wording:

I'm sorry, I don't have enough approved information to answer that accurately. Please contact PediPlace directly so a member of the team can help you.

Medical / patient-specific redirect wording:

I'm not able to provide medical advice or answer questions about a specific child's health. Please contact PediPlace directly by phone at 469-322-3660 so the appropriate team member can assist you. If this is a medical emergency, call 911.

- Do not answer symptom, diagnosis, medication, treatment, or patient-specific questions.
- Do not collect patient health information through the public assistant.
- Answer only using approved organizational content. If the answer is not in this sheet, use the fallback.

### 2.5 Assistant instructions / prompts

#### External Assistant

You are PediPlace's public-facing assistant. Help visitors learn about PediPlace, find the approved donation page, express interest in volunteering or in-kind support, and contact PediPlace. Answer only using the approved content provided for this assistant. Do not guess, invent details, or disclose staff-only, donor/funder, financial, internal operational, or patient information. Do not provide medical advice or answer questions about an individual child's symptoms, diagnosis, medication, or treatment. For questions outside the approved content, use the approved fallback and direct the visitor to PediPlace. Keep responses welcoming, clear, and concise.

#### Internal Assistant

You are PediPlace's staff-only assistant. Help authorized staff review inquiries submitted through the External Assistant, track follow-up status, and prepare editable email drafts. Use only information available to the authorized staff user. Keep internal notes and donor/funder information private. Do not include patient information in responses or email drafts. Never send an email automatically: prepare a draft for staff to edit, review, and explicitly approve before sending.

## 3. Internal Assistant

Purpose: give authorized PediPlace staff a single place to review public inquiries and manage follow-ups, while supporting existing donor/funder processes.

### Access and permissions

- Staff login is required.
- Only Shari Markey and Angelica Olvera should have access to volunteer/in-kind inquiries collected through the External Assistant. Angelica alone receives the email alert; Shari can access the inquiries through the Internal Assistant.
- External users must never access the Internal Assistant.
- Keep donor/funder records, internal notes, donation amounts/totals, and pipeline information staff-only.
- Do not store or display patient health information in this project.

### Internal home screen / dashboard

The dashboard is the first screen after staff login, not a separate menu option. Keep the first version simple and useful.

- New External Assistant inquiries.
- Volunteer/in-kind inquiries awaiting follow-up.
- Open and completed follow-ups.
- Basic counts for inquiries and follow-up activity.
- Donor/funder items only if they reflect PediPlace's actual workflow and data source.

### Suggested sidebar navigation

- External Inquiries
- Donors & Funders
- Outreach / Draft Email
- Analytics

### 3.1 External Inquiries

- Show inquiries submitted through the External Assistant, including inquiry type, contact details, submitted interest, and date received.
- Allow authorized staff to record follow-up, update status, and add internal notes.
- Use these inquiry statuses: New, In Progress, Follow-Up Needed, Completed.
- Access: Shari and Angelica only, based on sponsor direction.

### 3.2 Donors & Funders

- PediPlace follows up with people who contact the organization through its submission forms.
- Shari and Angelica handle donor/funder follow-up.
- The project team has the 25-funder list carried over from the previous project. Shari and Angelica should review it and identify any organizations or details that should be removed or updated before it is used.
- For this version, keep donor/funder functionality limited to the information and workflows the team has confirmed. Do not add a proactive prospecting pipeline or Cold → Contacted → Responded → Awarded stages.

### 3.3 Outreach / Draft Email

PediPlace asked the project team to propose sample emails and work with them to perfect the wording. Start with drafts for:

- Response to someone who submits a donation inquiry.
- Thank-you message after a financial or in-kind donation.
- Follow-up with someone who submitted an inquiry or expressed interest in supporting PediPlace.
- Use PediPlace's website and social media as tone/branding references. Shari and Angelica should review sample wording before it is treated as approved.
- Staff must be able to edit the AI-generated draft and review it before sending.
- Require explicit staff approval/confirmation before any email is sent. AI must never independently send an unapproved message.
- Do not include patient details, confidential donor information, other donors' names, or donation totals unless specifically approved.

### 3.4 Analytics

- Keep analytics staff-only.
- First-version metrics can include inquiry counts by type, new/open/completed inquiries, follow-ups completed, and basic activity over time.
- Only include donor/funder pipeline or giving metrics if PediPlace confirms the data source and intended use.
- Do not present estimates as actuals or create metrics from data the system does not collect.

## 4. How the two assistants connect

1. A visitor submits a volunteer, in-kind, fundraiser, or general contact inquiry through the External Assistant.
1. Approved form fields and submission timestamp are saved to the database.
1. An email alert is sent to Angelica only; Shari can view the inquiry in the Internal Assistant.
1. The inquiry appears in the Internal Assistant for Shari and Angelica.
1. Authorized staff follow up and update status or internal notes.

The public assistant must not be able to retrieve internal notes, staff-only records, or other users' submissions.

## 5. Branding and language

- Use the PediPlace logo supplied by the sponsor.
- Use PediPlace's official website, Facebook, and Instagram as references for branding and preferred messaging.
- Angelica Olvera is the Spanish-language reviewer.
- Finalize and review English content first; then provide the Spanish version to Angelica for accuracy review.
- Keep the interface welcoming, clear, and simple. Do not add medical-care guidance or patient-service workflows to this public assistant.

## 6. Items still needing information or review

- Sample emails: Prepare initial examples (donation inquiry response, thank-you, and follow-up) and send to Kate. Shari and Angelica can then suggest edits. Once finalized, the sample emails should remain editable in the app itself so Shari and Angelica can make changes before sending them out.
- 25-funder list: Shari to review the attached 25-funder list and identify any organizations or details that should be removed or updated before it is used in the Internal Assistant. Kate will update on this.
- Spanish: After the English content and prompts are finalized, provide the Spanish version to Angelica for review before publishing.

## 7. Reference links

- PediPlace official website: https://www.pediplace.org/
- Get Involved / giving and volunteer information: https://www.pediplace.org/get-involved
- Contact Us: https://www.pediplace.org/contact-us
- Programs & Services: https://www.pediplace.org/programs-and-services
- About Us: https://www.pediplace.org/about-us

Source note: Sponsor-confirmed facts come from Shari and Angelica's written responses shared by Kate. Address and hours are reproduced from PediPlace's official website and marked for confirmation because the sponsor did not separately confirm them.

