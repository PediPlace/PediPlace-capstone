import { supabase } from './supabase';
import { askAssistant } from '../utils/geminiApi';
import { APPROVED_FACTS, type EmailSample, type EmailSampleId } from '../data/emailSamples';

/*
 * Saved email drafts (supabase/migrations/0003_outreach_drafts.sql).
 * Nothing here sends email. A draft is 'draft' (editable) or 'approved' (locked by the
 * database); after approval, staff send it from their own email.
 */

export type DraftStatus = 'draft' | 'approved';

export interface OutreachDraft {
  id: string;
  createdAt: string;
  createdBy: string;
  authorName: string;
  sample: EmailSampleId;
  inquiryId: string | null;
  recipientName: string;
  recipientEmail: string;
  subject: string;
  body: string;
  status: DraftStatus;
  updatedAt: string;
  approvedAt: string | null;
}

export interface DraftFields {
  recipientName: string;
  recipientEmail: string;
  subject: string;
  body: string;
}

export const DRAFT_MAX_LENGTH = { recipientName: 100, recipientEmail: 254, subject: 200, body: 10000 } as const;

const COLUMNS =
  'id, created_at, created_by, author_name, sample, inquiry_id, recipient_name, recipient_email, subject, body, status, updated_at, approved_at';

type DraftRow = {
  id: string;
  created_at: string;
  created_by: string;
  author_name: string;
  sample: EmailSampleId;
  inquiry_id: string | null;
  recipient_name: string;
  recipient_email: string;
  subject: string;
  body: string;
  status: DraftStatus;
  updated_at: string;
  approved_at: string | null;
};

function toDraft(r: DraftRow): OutreachDraft {
  return {
    id: r.id,
    createdAt: r.created_at,
    createdBy: r.created_by,
    authorName: r.author_name,
    sample: r.sample,
    inquiryId: r.inquiry_id,
    recipientName: r.recipient_name,
    recipientEmail: r.recipient_email,
    subject: r.subject,
    body: r.body,
    status: r.status,
    updatedAt: r.updated_at,
    approvedAt: r.approved_at,
  };
}

function db() {
  if (!supabase) throw new Error('not_configured');
  return supabase;
}

function toColumns(f: DraftFields) {
  return {
    recipient_name: f.recipientName.trim(),
    recipient_email: f.recipientEmail.trim(),
    subject: f.subject.trim(),
    body: f.body.trim(),
  };
}

/* Newest first */
export async function listDrafts(): Promise<OutreachDraft[]> {
  const { data, error } = await db().from('outreach_drafts').select(COLUMNS).order('created_at', { ascending: false }).limit(200);
  if (error) throw new Error('load_failed');
  return (data as DraftRow[]).map(toDraft);
}

export async function createDraft(sample: EmailSampleId, inquiryId: string | null, fields: DraftFields): Promise<OutreachDraft> {
  const { data, error } = await db()
    .from('outreach_drafts')
    .insert({ sample, inquiry_id: inquiryId, ...toColumns(fields) })
    .select(COLUMNS)
    .single();
  if (error || !data) throw new Error('save_failed');
  return toDraft(data as DraftRow);
}

/* Saves edits; with approve=true also approves, which locks the draft */
export async function updateDraft(id: string, fields: DraftFields, approve = false): Promise<OutreachDraft> {
  const { data, error } = await db()
    .from('outreach_drafts')
    .update({ ...toColumns(fields), ...(approve ? { status: 'approved' } : {}) })
    .eq('id', id)
    .select(COLUMNS)
    .maybeSingle();
  // No row back means the database refused it (already approved, or not yours)
  if (error || !data) throw new Error('save_failed');
  return toDraft(data as DraftRow);
}

export async function discardDraft(id: string): Promise<void> {
  const { error, count } = await db().from('outreach_drafts').delete({ count: 'exact' }).eq('id', id);
  if (error || count === 0) throw new Error('delete_failed');
}

export interface RecipientContext {
  name: string;
  organization?: string;
  interest?: string;
  description?: string;
  receivedOn?: string;
}

/*
 * Asks the AI to personalise a sample. The staff-only server function adds Kate's
 * Internal Assistant prompt; these rules keep the draft to approved facts.
 */
export async function draftWithAI(sample: EmailSample, recipient: RecipientContext, staffNotes: string): Promise<{ subject: string; body: string }> {
  const details = [
    recipient.name && `Name: ${recipient.name}`,
    recipient.organization && `Organization: ${recipient.organization}`,
    recipient.interest && `Interest type: ${recipient.interest}`,
    recipient.description && `What they wrote: "${recipient.description}"`,
    recipient.receivedOn && `Inquiry received: ${recipient.receivedOn}`,
  ].filter(Boolean).join('\n');

  const prompt = `Personalise this PediPlace sample email ("${sample.label}") for the recipient below.

Rules:
- Use only facts from APPROVED FACTS, RECIPIENT DETAILS and STAFF NOTES. Do not invent numbers, statistics, amounts, dates, programs or promises.
- Where a detail is missing, keep a [square-bracket placeholder] for staff to fill in.
- Keep the sample's structure, tone and signature block. Warm, clear, under 250 words.
- No patient or health information. No other donors' names, donation totals or internal notes.
- Plain text only, no markdown or asterisks.
- First line must be "Subject: ..." followed by a blank line, then the email body.

APPROVED FACTS:
${APPROVED_FACTS}

RECIPIENT DETAILS:
${details || '(none given)'}

STAFF NOTES:
${staffNotes.trim() || '(none)'}

SAMPLE:
Subject: ${sample.subject}

${sample.body}`;

  return parseDraft(await askAssistant(prompt), sample.subject);
}

/* Splits "Subject: ..." off the top and strips markdown the AI sometimes adds */
export function parseDraft(text: string, fallbackSubject: string): { subject: string; body: string } {
  const clean = text.replace(/\*\*(.+?)\*\*/g, '$1').replace(/^#+\s*/gm, '').trim();
  const match = clean.match(/^subject:\s*(.+)\n+/i);
  if (!match) return { subject: fallbackSubject, body: clean };
  return { subject: match[1].trim(), body: clean.slice(match[0].length).trim() };
}

/* Opens the staff member's own email app with the approved text; nothing is sent by the app */
export function mailtoLink(d: Pick<OutreachDraft, 'recipientEmail' | 'subject' | 'body'>): string {
  return `mailto:${encodeURIComponent(d.recipientEmail)}?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(d.body)}`;
}
