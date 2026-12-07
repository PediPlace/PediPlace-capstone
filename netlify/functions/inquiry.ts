/*
 * Saves the site bot's volunteer / in-kind interest form into the `inquiries` table.
 * The browser never writes to the database itself; this function does, with the
 * service-role key from Netlify environment variables (never VITE_, never in src/):
 *   SUPABASE_SERVICE_ROLE_KEY  Supabase secret key
 *   VITE_SUPABASE_URL          project URL (public; also readable here)
 *
 * TODO: email alert to Angelica only (src/config/recipients.ts), docs/approved-content.md §2.3.
 */
import { createClient } from '@supabase/supabase-js';
import { INQUIRY_MAX_LENGTH, trimInquiry, validateInquiry } from '../../src/lib/inquiries';
import type { Inquiry, InquiryInterestType } from '../../src/lib/inquiries';

const MAX_BODY_CHARS = 10_000;

function json(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

/* Browsers always send Origin on a POST: reject calls from other websites */
function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return false;
  try {
    return new URL(origin).host === new URL(req.url).host;
  } catch {
    return false;
  }
}

/* Only the known form fields, as strings. Anything else in the request is ignored. */
function parseInquiry(body: unknown): Inquiry | null {
  if (!body || typeof body !== 'object') return null;
  const raw = body as Record<string, unknown>;
  const fields = Object.keys(INQUIRY_MAX_LENGTH) as (keyof Inquiry)[];
  const values: Record<string, string> = {};
  for (const field of fields) {
    const value = raw[field] ?? '';
    if (typeof value !== 'string') return null;
    values[field] = value;
  }
  return trimInquiry({ ...(values as unknown as Inquiry), interestType: values.interestType as InquiryInterestType });
}

export default async (req: Request): Promise<Response> => {
  if (req.method !== 'POST') return json(405, { error: 'method_not_allowed' });
  if (!isSameOrigin(req)) return json(403, { error: 'forbidden' });

  const url = (process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL)?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceKey) {
    console.error('inquiry: SUPABASE_SERVICE_ROLE_KEY or VITE_SUPABASE_URL is not set');
    return json(500, { error: 'not_configured' });
  }

  const text = await req.text();
  if (text.length > MAX_BODY_CHARS) return json(413, { error: 'too_large' });
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return json(400, { error: 'bad_request' });
  }

  const inquiry = parseInquiry(body);
  if (!inquiry) return json(400, { error: 'bad_request' });
  const errors = validateInquiry(inquiry);
  if (Object.keys(errors).length > 0) return json(400, { error: 'invalid', fields: errors });

  const language = (body as { language?: unknown }).language === 'es' ? 'es' : 'en';

  const db = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await db.from('inquiries').insert({
    name: inquiry.name,
    email: inquiry.email,
    phone: inquiry.phone,
    organization: inquiry.organization,
    interest_type: inquiry.interestType,
    description: inquiry.description,
    additional: inquiry.additional,
    language,
  });
  if (error) {
    // Log the database's reason, never the visitor's details
    console.error('inquiry: insert failed', error.code, error.message);
    return json(502, { error: 'save_failed' });
  }

  return json(200, { success: true });
};

export const config = { path: '/api/inquiry' };
