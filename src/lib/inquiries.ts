/* Fields from docs/approved-content.md §2.3 (volunteer / in-kind interest form) */

export const INQUIRY_INTEREST_TYPES = ['volunteering', 'in_kind', 'play_for_a_purpose', 'clinical', 'other'] as const;
export type InquiryInterestType = (typeof INQUIRY_INTEREST_TYPES)[number];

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
  if (!INQUIRY_INTEREST_TYPES.includes(inquiry.interestType as InquiryInterestType)) errors.interestType = 'required';
  if (!errors.email && !/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(inquiry.email)) errors.email = 'email';
  if (!errors.phone) {
    const digits = inquiry.phone.replace(/\D/g, '');
    if (!/^[\d\s()+.-]+$/.test(inquiry.phone) || digits.length < 10 || digits.length > 15) errors.phone = 'phone';
  }
  return errors;
}

/*
 * Sends the form to the Netlify Function (netlify/functions/inquiry.ts), which saves it in
 * Supabase. The browser never writes to the database directly.
 * TODO: the function should also email the alert to Angelica only (docs/approved-content.md §2.3).
 */
export async function submitInquiry(inquiry: Inquiry, language: 'en' | 'es' = 'en'): Promise<{ success: boolean }> {
  const response = await fetch('/api/inquiry', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...inquiry, language }),
  });
  return { success: response.ok };
}
