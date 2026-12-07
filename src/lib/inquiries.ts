/* Fields from docs/approved-content.md §2.3 (volunteer / in-kind interest form) */

export type InquiryInterestType = 'volunteering' | 'in_kind' | 'play_for_a_purpose' | 'clinical' | 'other';

export interface Inquiry {
  name: string;
  email: string;
  phone: string;
  organization: string; // optional
  interestType: InquiryInterestType | '';
  description: string;
  additional: string; // optional
}

export type InquiryError = 'required' | 'email' | 'phone' | 'tooLong';
export type InquiryErrors = Partial<Record<keyof Inquiry, InquiryError>>;

export const INQUIRY_MAX_LENGTH: Record<keyof Inquiry, number> = {
  name: 100,
  email: 254,
  phone: 30,
  organization: 150,
  interestType: 30,
  description: 500,
  additional: 500,
};

/* Organization and additional information are optional; everything else is required */
const REQUIRED: (keyof Inquiry)[] = ['name', 'email', 'phone', 'interestType', 'description'];

export function trimInquiry(inquiry: Inquiry): Inquiry {
  return {
    name: inquiry.name.trim(),
    email: inquiry.email.trim(),
    phone: inquiry.phone.trim(),
    organization: inquiry.organization.trim(),
    interestType: inquiry.interestType,
    description: inquiry.description.trim(),
    additional: inquiry.additional.trim(),
  };
}

/* Expects a trimmed inquiry. Returns {} when everything is valid. */
export function validateInquiry(inquiry: Inquiry): InquiryErrors {
  const errors: InquiryErrors = {};
  for (const field of Object.keys(INQUIRY_MAX_LENGTH) as (keyof Inquiry)[]) {
    if (inquiry[field].length > INQUIRY_MAX_LENGTH[field]) errors[field] = 'tooLong';
  }
  for (const field of REQUIRED) {
    if (!inquiry[field]) errors[field] = 'required';
  }
  if (!errors.email && !/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(inquiry.email)) errors.email = 'email';
  if (!errors.phone) {
    const digits = inquiry.phone.replace(/\D/g, '');
    if (!/^[\d\s()+.-]+$/.test(inquiry.phone) || digits.length < 10 || digits.length > 15) errors.phone = 'phone';
  }
  return errors;
}

// TODO: save to Supabase with a timestamp and send the alert to INQUIRY_RECIPIENTS
// (Angelica only, per docs/approved-content.md §2.3). Until then nothing is saved.
export async function submitInquiry(inquiry: Inquiry): Promise<{ success: boolean }> {
  console.log('Inquiry submitted (not saved or sent yet):', inquiry);
  return { success: true };
}
