import { supabase } from './supabase';
import type { InquiryInterestType } from './inquiries';
import { SITE_TEXT } from '../data/siteContent';

/*
 * Staff-side reads and updates for the External Inquiries screen.
 * The database's access rules (supabase/migrations/0001_init.sql) decide who sees what:
 * only staff with inquiry access (Shari and Angelica) get any rows back, and they can
 * change only the status and add notes. Nothing here can edit or delete a submission.
 * Kept apart from inquiries.ts, which the Netlify Function also imports.
 */

/* Statuses from docs/approved-content.md §3.1, in workflow order */
export const INQUIRY_STATUSES = ['new', 'in_progress', 'follow_up_needed', 'completed'] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  new: 'New',
  in_progress: 'In Progress',
  follow_up_needed: 'Follow-Up Needed',
  completed: 'Completed',
};

/* Same wording the visitor picked from on the form */
export const INTEREST_LABELS: Record<InquiryInterestType, string> = {
  volunteering: SITE_TEXT.formInterestVolunteering.en,
  in_kind: SITE_TEXT.formInterestInKind.en,
  play_for_a_purpose: SITE_TEXT.formInterestPlayForAPurpose.en,
  clinical: SITE_TEXT.formInterestClinical.en,
  other: SITE_TEXT.formInterestOther.en,
};

export interface StaffInquiry {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  phone: string;
  organization: string;
  interestType: InquiryInterestType;
  description: string;
  additional: string;
  language: 'en' | 'es';
  status: InquiryStatus;
  updatedAt: string;
}

export interface InquiryNote {
  id: string;
  authorId: string;
  authorName: string;
  body: string;
  createdAt: string;
}

export const NOTE_MAX_LENGTH = 2000;

function db() {
  if (!supabase) throw new Error('not_configured');
  return supabase;
}

const INQUIRY_COLUMNS =
  'id, created_at, name, email, phone, organization, interest_type, description, additional, language, status, updated_at';

type InquiryRow = {
  id: string;
  created_at: string;
  name: string;
  email: string;
  phone: string;
  organization: string;
  interest_type: InquiryInterestType;
  description: string;
  additional: string;
  language: 'en' | 'es';
  status: InquiryStatus;
  updated_at: string;
};

function toInquiry(row: InquiryRow): StaffInquiry {
  return {
    id: row.id,
    createdAt: row.created_at,
    name: row.name,
    email: row.email,
    phone: row.phone,
    organization: row.organization,
    interestType: row.interest_type,
    description: row.description,
    additional: row.additional,
    language: row.language,
    status: row.status,
    updatedAt: row.updated_at,
  };
}

/* Newest first */
export async function listInquiries(): Promise<StaffInquiry[]> {
  const { data, error } = await db()
    .from('inquiries')
    .select(INQUIRY_COLUMNS)
    .order('created_at', { ascending: false })
    .limit(500);
  if (error) throw new Error('load_failed');
  return (data as InquiryRow[]).map(toInquiry);
}

export async function updateInquiryStatus(id: string, status: InquiryStatus): Promise<StaffInquiry> {
  const { data, error } = await db()
    .from('inquiries')
    .update({ status })
    .eq('id', id)
    .select(INQUIRY_COLUMNS)
    .maybeSingle();
  // No row back means the access rules refused it
  if (error || !data) throw new Error('save_failed');
  return toInquiry(data as InquiryRow);
}

type NoteRow = { id: string; author_id: string; author_name: string; body: string; created_at: string };

function toNote(row: NoteRow): InquiryNote {
  return { id: row.id, authorId: row.author_id, authorName: row.author_name, body: row.body, createdAt: row.created_at };
}

/* Oldest first, so the history reads top to bottom */
export async function listNotes(inquiryId: string): Promise<InquiryNote[]> {
  const { data, error } = await db()
    .from('inquiry_notes')
    .select('id, author_id, author_name, body, created_at')
    .eq('inquiry_id', inquiryId)
    .order('created_at', { ascending: true });
  if (error) throw new Error('load_failed');
  return (data as NoteRow[]).map(toNote);
}

/* The database fills in the author and the time; the app can't set them */
export async function addNote(inquiryId: string, body: string): Promise<InquiryNote> {
  const { data, error } = await db()
    .from('inquiry_notes')
    .insert({ inquiry_id: inquiryId, body })
    .select('id, author_id, author_name, body, created_at')
    .single();
  if (error || !data) throw new Error('save_failed');
  return toNote(data as NoteRow);
}
