/*
 * Sample emails for Outreach / Draft Email (docs/approved-content.md §3.3 and §6).
 *
 * PROPOSED wording by the project team, awaiting review by Shari and Angelica (via Kate).
 * Once they send edits, replace the text below. Use only facts from APPROVED_FACTS.
 * [Square brackets] mark details staff fill in before approving.
 */

export type EmailSampleId = 'donation_inquiry_reply' | 'thank_you' | 'follow_up';

export interface EmailSample {
  id: EmailSampleId;
  label: string;
  description: string;
  subject: string;
  body: string;
}

const SIGNATURE = `[Your Name]
[Your Title]
PediPlace
469-322-3660 | https://www.pediplace.org/`;

export const EMAIL_SAMPLES: EmailSample[] = [
  {
    id: 'donation_inquiry_reply',
    label: 'Donation inquiry reply',
    description: 'Reply to someone who asked about donating.',
    subject: 'Thank you for your interest in supporting PediPlace',
    body: `Hi [Name],

Thank you for reaching out about supporting PediPlace. For more than 32 years, PediPlace has provided a medical home for children and families across North Texas, including children from low-income families who might otherwise go without care.

You can make a gift through our secure donation page: https://www.pediplace.org/get-involved

[Answer any specific question they asked.]

If you have any questions, please reply to this email or call us at 469-322-3660.

With gratitude,
${SIGNATURE}`,
  },
  {
    id: 'thank_you',
    label: 'Thank-you after a donation',
    description: 'Thank someone for a financial or in-kind gift.',
    subject: 'Thank you for your gift to PediPlace',
    body: `Hi [Name],

Thank you for your generous [financial / in-kind] gift to PediPlace. [Describe the gift, for example "the new books your team donated".]

Support like yours helps PediPlace make quality pediatric healthcare accessible to children and families across North Texas.

We are grateful to have you as part of the PediPlace community.

Warm regards,
${SIGNATURE}`,
  },
  {
    id: 'follow_up',
    label: 'Follow-up on an inquiry',
    description: 'Follow up with someone who submitted an inquiry or expressed interest.',
    subject: 'Following up on your interest in PediPlace',
    body: `Hi [Name],

Thank you for your interest in supporting PediPlace through [their interest]. I'm following up on the inquiry you sent us on [date].

[Next step, for example a time to talk or what PediPlace currently needs.]

Please reply to this email or call us at 469-322-3660 with any questions. We look forward to working with you.

Best regards,
${SIGNATURE}`,
  },
];

/*
 * The only facts the AI may use, from docs/approved-content.md §2.1–2.4.
 * Do not add statistics, amounts or program claims that aren't approved.
 */
export const APPROVED_FACTS = `- PediPlace is a nonprofit pediatric healthcare organization that has served children and families across North Texas for more than 32 years.
- PediPlace provides a medical home for children, including children from low-income families who might otherwise go without care or unnecessarily rely on emergency rooms.
- PediPlace is the only organization of its type, size, and scope in North Texas that is not affiliated with a hospital system, and one of the few clinics in North Texas that accepts Foster Care Medicaid.
- Donation page: https://www.pediplace.org/get-involved
- Website: https://www.pediplace.org/
- Phone: 469-322-3660
- Current volunteer needs are mainly in-kind donations and help with the Spring fundraiser. PediPlace does not currently have regular volunteer opportunities inside the clinic.
- All items donated to PediPlace must be new.
- Play for a Purpose (Spring fundraiser) is on April 11, 2027. Volunteer requests are due by March 12, 2027, to Shari Markey (Shari.Markey@pediplace.org) or Angelica Olvera (Angelica.Olvera@pediplace.org).
- NP, MA, and PA students seeking clinical hours may contact Cassandra Singleton, Director of Clinical Operations, at Cassandra.singleton@pediplace.org.`;
