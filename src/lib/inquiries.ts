export type InquiryInterest = 'volunteer' | 'in_kind';

export interface Inquiry {
  name: string;
  email: string;
  phone: string;
  organization: string;
  interest: InquiryInterest | '';
  message: string;
}

export type InquiryError = 'required' | 'email' | 'phone' | 'tooLong';
export type InquiryErrors = Partial<Record<keyof Inquiry, InquiryError>>;

const MAX_LENGTH: Record<keyof Inquiry, number> = {
  name: 100,
  email: 254,
  phone: 30,
  organization: 150,
  interest: 20,
  message: 500,
};

/* Phone and organization are optional; everything else is required */
const REQUIRED: (keyof Inquiry)[] = ['name', 'email', 'interest', 'message'];

export function trimInquiry(inquiry: Inquiry): Inquiry {
  return {
    name: inquiry.name.trim(),
    email: inquiry.email.trim(),
    phone: inquiry.phone.trim(),
    organization: inquiry.organization.trim(),
    interest: inquiry.interest,
    message: inquiry.message.trim(),
  };
}

/* Expects a trimmed inquiry. Returns {} when everything is valid. */
export function validateInquiry(inquiry: Inquiry): InquiryErrors {
  const errors: InquiryErrors = {};
  for (const field of Object.keys(MAX_LENGTH) as (keyof Inquiry)[]) {
    if (inquiry[field].length > MAX_LENGTH[field]) errors[field] = 'tooLong';
  }
  for (const field of REQUIRED) {
    if (!inquiry[field]) errors[field] = 'required';
  }
  if (!errors.email && !/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(inquiry.email)) errors.email = 'email';
  if (!errors.phone && inquiry.phone) {
    const digits = inquiry.phone.replace(/\D/g, '');
    if (!/^[\d\s()+.-]+$/.test(inquiry.phone) || digits.length < 10 || digits.length > 15) errors.phone = 'phone';
  }
  return errors;
}

// TODO: save to Supabase and notify INQUIRY_RECIPIENTS
export async function submitInquiry(inquiry: Inquiry): Promise<{ success: boolean }> {
  console.log('Inquiry submitted (not saved or sent yet):', inquiry);
  return { success: true };
}
