// FAKE placeholder emails. The donors and addresses below do not exist.
// TODO: replace with PediPlace's real sample emails - keep my email id - dal059221@utdallas.edu
export interface SampleDonorEmail {
  donorName: string;
  donorEmail: string;
  testRecipient: string;
  subject: string;
  body: string;
}

export const SAMPLE_DONOR_EMAILS: SampleDonorEmail[] = [
  {
    donorName: 'Fake Donor One',
    donorEmail: 'fake.donor.one@example.com',
    testRecipient: 'dal059221@utdallas.edu',
    subject: '[FAKE SAMPLE] Thank you for your interest',
    body: 'Dear Fake Donor One,\n\nThis is placeholder text, not a real PediPlace email.\n\nSincerely,\n[Staff name]',
  },
  {
    donorName: 'Fake Donor Two',
    donorEmail: 'fake.donor.two@example.com',
    testRecipient: 'dal059221@utdallas.edu',
    subject: '[FAKE SAMPLE] Introduction',
    body: 'Dear Fake Donor Two,\n\nThis is placeholder text, not a real PediPlace email.\n\nSincerely,\n[Staff name]',
  },
];
