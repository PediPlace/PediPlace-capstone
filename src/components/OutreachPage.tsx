import { useCallback, useEffect, useState } from 'react';
import { Mail, Plus, Sparkles, RotateCcw, Save, CheckCircle2, Copy, Trash2, AlertTriangle, Lock } from 'lucide-react';
import { AuthUser } from './LoginPage';
import { EMAIL_SAMPLES, type EmailSample, type EmailSampleId } from '../data/emailSamples';
import { INTEREST_LABELS, listInquiries, type StaffInquiry } from '../lib/staffInquiries';
import {
  DRAFT_MAX_LENGTH,
  createDraft,
  discardDraft,
  draftWithAI,
  listDrafts,
  mailtoLink,
  updateDraft,
  type DraftFields,
  type OutreachDraft,
} from '../lib/outreachDrafts';

function formatDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

function sampleById(id: EmailSampleId): EmailSample {
  return EMAIL_SAMPLES.find((s) => s.id === id) ?? EMAIL_SAMPLES[0];
}

/* What the editor is showing: a new draft (maybe from an inquiry) or a saved one */
type Selection = { kind: 'new'; inquiry: StaffInquiry | null; key: number } | { kind: 'saved'; id: string };

interface OutreachPageProps {
  user: AuthUser;
  /* Set when staff click "Draft email" on an inquiry */
  startFromInquiry: StaffInquiry | null;
  onStartHandled: () => void;
}

export default function OutreachPage({ user, startFromInquiry, onStartHandled }: OutreachPageProps) {
  const [drafts, setDrafts] = useState<OutreachDraft[]>([]);
  const [inquiries, setInquiries] = useState<StaffInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [selection, setSelection] = useState<Selection>({ kind: 'new', inquiry: null, key: 0 });
  const canCreate = user.role !== 'viewer';

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setDrafts(await listDrafts());
      if (user.canViewInquiries) setInquiries(await listInquiries());
      setLoadError(false);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [user.canViewInquiries]);

  useEffect(() => { void refresh(); }, [refresh]);

  useEffect(() => {
    if (startFromInquiry) {
      setSelection({ kind: 'new', inquiry: startFromInquiry, key: Date.now() });
      onStartHandled();
    }
  }, [startFromInquiry, onStartHandled]);

  const saved = selection.kind === 'saved' ? drafts.find((d) => d.id === selection.id) ?? null : null;

  const handleSaved = (d: OutreachDraft) => {
    setDrafts((prev) => [d, ...prev.filter((x) => x.id !== d.id)]);
    setSelection({ kind: 'saved', id: d.id });
  };

  const handleDiscarded = (id: string) => {
    setDrafts((prev) => prev.filter((x) => x.id !== id));
    setSelection({ kind: 'new', inquiry: null, key: Date.now() });
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-gray-50 dark:bg-slate-950">
      {/* Header */}
      <div className="px-6 pt-6 pb-4 border-b border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-pedi-400 to-pedi-600 flex items-center justify-center shadow-md shadow-pedi-500/20 flex-shrink-0">
            <Mail className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Outreach / Draft Email</h1>
            <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">
              Start from a sample, personalise it, then approve. This app never sends email: after approval, send it from your own email.
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Saved drafts */}
        <div className="w-[20rem] flex-shrink-0 border-r border-gray-200 dark:border-slate-800 overflow-y-auto bg-white dark:bg-slate-900">
          {canCreate && (
            <div className="p-3 border-b border-gray-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setSelection({ kind: 'new', inquiry: null, key: Date.now() })}
                className="w-full inline-flex items-center justify-center gap-2 text-sm font-semibold bg-pedi-600 text-white px-4 py-2 rounded-xl hover:bg-pedi-700"
              >
                <Plus className="w-4 h-4" />
                New draft
              </button>
            </div>
          )}
          {loadError ? (
            <p className="text-sm text-red-600 dark:text-red-400 text-center px-6 py-10">Couldn't load drafts.</p>
          ) : drafts.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-slate-400 text-center px-6 py-10">
              {loading ? 'Loading…' : 'No saved drafts yet.'}
            </p>
          ) : (
            <ul>
              {drafts.map((d) => (
                <li key={d.id}>
                  <button
                    type="button"
                    onClick={() => setSelection({ kind: 'saved', id: d.id })}
                    className={`w-full text-left px-4 py-3 border-b border-gray-100 dark:border-slate-800 transition-colors ${
                      selection.kind === 'saved' && selection.id === d.id ? 'bg-pedi-50 dark:bg-pedi-500/10' : 'hover:bg-gray-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-gray-900 dark:text-slate-100 truncate">
                        {d.recipientName || 'No recipient yet'}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border whitespace-nowrap ${
                          d.status === 'approved'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20'
                            : 'bg-gray-50 text-gray-600 border-gray-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                        }`}
                      >
                        {d.status === 'approved' ? 'Approved' : 'Draft'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-slate-300 mt-1 truncate">{d.subject || '(no subject)'}</p>
                    <p className="text-[11px] text-gray-400 dark:text-slate-500 mt-0.5">
                      {sampleById(d.sample).label} · {d.authorName || 'Staff'} · {formatDate(d.updatedAt)}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Editor */}
        <div className="flex-1 overflow-y-auto">
          {selection.kind === 'saved' && saved ? (
            <DraftEditor key={saved.id} saved={saved} inquiries={inquiries} onSaved={handleSaved} onDiscarded={handleDiscarded} />
          ) : canCreate ? (
            <DraftEditor
              key={selection.kind === 'new' ? selection.key : 'new'}
              saved={null}
              startInquiry={selection.kind === 'new' ? selection.inquiry : null}
              inquiries={inquiries}
              onSaved={handleSaved}
              onDiscarded={handleDiscarded}
            />
          ) : (
            <div className="h-full flex items-center justify-center p-6">
              <p className="text-sm text-gray-500 dark:text-slate-400 max-w-sm text-center">
                Your account can view drafts but not create them. Ask an admin if you need to write outreach emails.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface DraftEditorProps {
  saved: OutreachDraft | null;
  startInquiry?: StaffInquiry | null;
  inquiries: StaffInquiry[];
  onSaved: (d: OutreachDraft) => void;
  onDiscarded: (id: string) => void;
}

/* Fills the sample's [Name], [their interest] and [date] from the inquiry, when there is one */
function fillSample(sample: EmailSample, inquiry: StaffInquiry | null): { subject: string; body: string } {
  if (!inquiry) return { subject: sample.subject, body: sample.body };
  const firstName = inquiry.name.trim().split(/\s+/)[0] || inquiry.name;
  const fill = (text: string) =>
    text
      .replace(/\[Name\]/g, firstName)
      .replace(/\[their interest\]/g, INTEREST_LABELS[inquiry.interestType].toLowerCase())
      .replace(/\[date\]/g, new Date(inquiry.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' }));
  return { subject: fill(sample.subject), body: fill(sample.body) };
}

function fieldsFromInquiry(sample: EmailSample, inquiry: StaffInquiry | null): DraftFields {
  return {
    recipientName: inquiry?.name ?? '',
    recipientEmail: inquiry?.email ?? '',
    ...fillSample(sample, inquiry),
  };
}

function DraftEditor({ saved, startInquiry = null, inquiries, onSaved, onDiscarded }: DraftEditorProps) {
  const [sampleId, setSampleId] = useState<EmailSampleId>(saved?.sample ?? (startInquiry ? 'follow_up' : 'donation_inquiry_reply'));
  const [inquiryId, setInquiryId] = useState<string | null>(saved?.inquiryId ?? startInquiry?.id ?? null);
  const [fields, setFields] = useState<DraftFields>(
    saved
      ? { recipientName: saved.recipientName, recipientEmail: saved.recipientEmail, subject: saved.subject, body: saved.body }
      : fieldsFromInquiry(sampleById(startInquiry ? 'follow_up' : 'donation_inquiry_reply'), startInquiry)
  );
  const [staffNotes, setStaffNotes] = useState('');
  const [busy, setBusy] = useState<'' | 'ai' | 'save' | 'approve' | 'discard'>('');
  const [message, setMessage] = useState<{ kind: 'error' | 'info'; text: string } | null>(null);
  const [confirmApprove, setConfirmApprove] = useState(false);
  const [copied, setCopied] = useState(false);

  const locked = saved?.status === 'approved';
  const isNew = !saved;
  const sample = sampleById(sampleId);
  const inquiry = inquiries.find((i) => i.id === inquiryId) ?? (startInquiry?.id === inquiryId ? startInquiry : null);
  const hasPlaceholders = /\[[^\]]+\]/.test(`${fields.subject}\n${fields.body}`);

  const set = (key: keyof DraftFields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setFields((f) => ({ ...f, [key]: e.target.value }));

  const chooseSample = (id: EmailSampleId) => {
    setSampleId(id);
    setFields((f) => ({ ...f, ...fillSample(sampleById(id), inquiry) }));
  };

  /* Refills the text only if staff haven't edited it yet, so no edits are lost */
  const chooseInquiry = (id: string) => {
    const next = inquiries.find((i) => i.id === id) ?? null;
    setInquiryId(next?.id ?? null);
    setFields((f) => {
      const untouched = f.body === fillSample(sample, inquiry).body && f.subject === fillSample(sample, inquiry).subject;
      return {
        ...f,
        recipientName: next?.name ?? '',
        recipientEmail: next?.email ?? '',
        ...(untouched ? fillSample(sample, next) : {}),
      };
    });
  };

  const runAI = async () => {
    setBusy('ai');
    setMessage(null);
    try {
      const result = await draftWithAI(
        sample,
        {
          name: fields.recipientName,
          organization: inquiry?.organization,
          interest: inquiry ? INTEREST_LABELS[inquiry.interestType] : undefined,
          description: inquiry?.description,
          receivedOn: inquiry ? new Date(inquiry.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' }) : undefined,
        },
        staffNotes
      );
      if (!result.body) throw new Error('The AI returned an empty draft. Try again.');
      setFields((f) => ({ ...f, subject: result.subject.slice(0, DRAFT_MAX_LENGTH.subject), body: result.body.slice(0, DRAFT_MAX_LENGTH.body) }));
      setMessage({ kind: 'info', text: 'AI draft ready. Check every fact before approving: the AI can make mistakes.' });
    } catch (e) {
      setMessage({ kind: 'error', text: e instanceof Error ? e.message : 'The AI draft failed. Try again.' });
    } finally {
      setBusy('');
    }
  };

  const save = async (approve: boolean) => {
    if (!fields.body.trim()) {
      setMessage({ kind: 'error', text: 'The email body is empty.' });
      return;
    }
    setBusy(approve ? 'approve' : 'save');
    setMessage(null);
    try {
      let draft = saved ?? (await createDraft(sampleId, inquiryId, fields));
      if (saved || approve) draft = await updateDraft(draft.id, fields, approve);
      onSaved(draft);
    } catch {
      setMessage({ kind: 'error', text: "Couldn't save. Check your connection and try again." });
      setBusy('');
    }
  };

  const discard = async () => {
    const question = locked
      ? 'Delete this approved email? It is removed from the list for everyone and cannot be recovered. Anything already sent from your own email is not affected.'
      : 'Discard this draft? It will be deleted and cannot be recovered.';
    if (!saved || !window.confirm(question)) return;
    setBusy('discard');
    try {
      await discardDraft(saved.id);
      onDiscarded(saved.id);
    } catch {
      setMessage({
        kind: 'error',
        text: locked
          ? "Couldn't delete this email. Only its author, Shari or Angelica can delete an approved email."
          : "Couldn't discard this draft.",
      });
      setBusy('');
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`Subject: ${fields.subject}\n\n${fields.body}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard blocked */ }
  };

  const card = 'bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-2xl p-5';
  const label = 'block text-[11px] font-semibold uppercase tracking-wide text-gray-400 dark:text-slate-500 mb-1';
  const input =
    'w-full text-sm border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-2 bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-200 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pedi-400 disabled:bg-gray-50 dark:disabled:bg-slate-800/50 disabled:text-gray-600';
  const secondaryBtn =
    'inline-flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-slate-200 border border-gray-200 dark:border-slate-700 px-3 py-2 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed';

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-4">
      {locked && saved && (
        <div className="flex items-start gap-3 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-2xl p-4">
          <Lock className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-emerald-800 dark:text-emerald-200">
            <p className="font-semibold">Approved{saved.approvedAt ? ` on ${formatDate(saved.approvedAt)}` : ''}. This draft is locked.</p>
            <p className="mt-0.5">Send it from your own email: open it in your email app or copy it. To change it, start a new draft; to remove it, press Delete.</p>
          </div>
        </div>
      )}

      {/* 1. Sample */}
      {isNew && (
        <div className={card}>
          <p className={label}>1. Choose a sample</p>
          <div className="grid sm:grid-cols-3 gap-2">
            {EMAIL_SAMPLES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => chooseSample(s.id)}
                className={`text-left p-3 rounded-xl border transition-colors ${
                  s.id === sampleId
                    ? 'border-pedi-400 bg-pedi-50 dark:bg-pedi-500/10'
                    : 'border-gray-200 dark:border-slate-700 hover:border-pedi-300'
                }`}
              >
                <p className="text-sm font-semibold text-gray-800 dark:text-slate-100">{s.label}</p>
                <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{s.description}</p>
              </button>
            ))}
          </div>
          <p className="text-[11px] text-amber-700 dark:text-amber-400 mt-2">
            Sample wording is proposed and awaiting review by Shari and Angelica.
          </p>
        </div>
      )}

      {/* 2. Recipient */}
      <div className={card}>
        <p className={label}>{isNew ? '2. Who is it for?' : 'Recipient'}</p>
        {isNew && inquiries.length > 0 && (
          <div className="mb-3">
            <label htmlFor="draft-inquiry" className="text-xs text-gray-500 dark:text-slate-400">From an external inquiry (optional)</label>
            <select
              id="draft-inquiry"
              value={inquiryId ?? ''}
              onChange={(e) => chooseInquiry(e.target.value)}
              className={`${input} mt-1`}
            >
              <option value="">No inquiry: type the details below</option>
              {inquiries.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name} · {INTEREST_LABELS[i.interestType]} · {new Date(i.createdAt).toLocaleDateString()}
                </option>
              ))}
            </select>
          </div>
        )}
        {!isNew && inquiry && (
          <p className="text-xs text-gray-500 dark:text-slate-400 mb-3">
            Linked to the inquiry from {inquiry.name} ({INTEREST_LABELS[inquiry.interestType]}).
          </p>
        )}
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="draft-name" className="text-xs text-gray-500 dark:text-slate-400">Name</label>
            <input id="draft-name" value={fields.recipientName} onChange={set('recipientName')} disabled={locked} maxLength={DRAFT_MAX_LENGTH.recipientName} className={`${input} mt-1`} />
          </div>
          <div>
            <label htmlFor="draft-email" className="text-xs text-gray-500 dark:text-slate-400">Email</label>
            <input id="draft-email" type="email" value={fields.recipientEmail} onChange={set('recipientEmail')} disabled={locked} maxLength={DRAFT_MAX_LENGTH.recipientEmail} className={`${input} mt-1`} />
          </div>
        </div>
      </div>

      {/* 3. AI help */}
      {!locked && (
        <div className={card}>
          <p className={label}>{isNew ? '3. Personalise with AI (optional)' : 'Personalise with AI (optional)'}</p>
          <label htmlFor="draft-notes" className="text-xs text-gray-500 dark:text-slate-400">
            Details for the AI to include, e.g. "donated 40 new books for the waiting room". Only confirmed facts.
          </label>
          <textarea id="draft-notes" value={staffNotes} onChange={(e) => setStaffNotes(e.target.value)} rows={2} maxLength={1000} className={`${input} mt-1`} />
          <div className="flex flex-wrap gap-2 mt-3">
            <button type="button" onClick={() => void runAI()} disabled={!!busy} className="inline-flex items-center gap-2 text-sm font-semibold bg-violet-600 text-white px-4 py-2 rounded-xl hover:bg-violet-700 disabled:opacity-40">
              <Sparkles className="w-4 h-4" />
              {busy === 'ai' ? 'Drafting…' : 'Draft with AI'}
            </button>
            <button type="button" onClick={() => chooseSample(sampleId)} disabled={!!busy} className={secondaryBtn}>
              <RotateCcw className="w-4 h-4" />
              Reset to sample
            </button>
          </div>
          <p className="text-[11px] text-gray-400 dark:text-slate-500 mt-2">
            The AI sees only the sample, PediPlace's approved facts, the recipient details above and your notes. Never include patient or health information.
          </p>
        </div>
      )}

      {/* 4. Email */}
      <div className={card}>
        <p className={label}>{isNew ? '4. Review and edit' : 'Email'}</p>
        <label htmlFor="draft-subject" className="text-xs text-gray-500 dark:text-slate-400">Subject</label>
        <input id="draft-subject" value={fields.subject} onChange={set('subject')} disabled={locked} maxLength={DRAFT_MAX_LENGTH.subject} className={`${input} mt-1 mb-3`} />
        <label htmlFor="draft-body" className="text-xs text-gray-500 dark:text-slate-400">Message</label>
        <textarea id="draft-body" value={fields.body} onChange={set('body')} disabled={locked} rows={16} maxLength={DRAFT_MAX_LENGTH.body} className={`${input} mt-1 font-[inherit] leading-relaxed`} />

        {!locked && hasPlaceholders && (
          <p className="flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-400 mt-2">
            <AlertTriangle className="w-3.5 h-3.5" />
            Some [square-bracket] details still need filling in.
          </p>
        )}

        {message && (
          <p className={`text-sm mt-3 ${message.kind === 'error' ? 'text-red-600 dark:text-red-400' : 'text-violet-700 dark:text-violet-300'}`}>
            {message.text}
          </p>
        )}

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2 mt-4">
          {locked ? (
            <>
              <a
                href={mailtoLink(fields)}
                className="inline-flex items-center gap-2 text-sm font-semibold bg-pedi-600 text-white px-4 py-2 rounded-xl hover:bg-pedi-700"
              >
                <Mail className="w-4 h-4" />
                Open in my email app
              </a>
              <button type="button" onClick={() => void copy()} className={secondaryBtn}>
                <Copy className="w-4 h-4" />
                {copied ? 'Copied' : 'Copy email'}
              </button>
              <button type="button" onClick={() => void discard()} disabled={!!busy} className="ml-auto inline-flex items-center gap-2 text-sm font-medium text-red-600 dark:text-red-400 px-3 py-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-500/10 disabled:opacity-40">
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </>
          ) : confirmApprove ? (
            <div className="w-full bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-xl p-3">
              <p className="text-sm text-amber-900 dark:text-amber-200">
                Approve this email? You've checked every fact, name and detail. It will be locked; nothing is sent automatically.
              </p>
              <div className="flex gap-2 mt-2">
                <button type="button" onClick={() => void save(true)} disabled={!!busy} className="inline-flex items-center gap-2 text-sm font-semibold bg-emerald-600 text-white px-4 py-2 rounded-xl hover:bg-emerald-700 disabled:opacity-40">
                  <CheckCircle2 className="w-4 h-4" />
                  {busy === 'approve' ? 'Approving…' : 'Yes, approve'}
                </button>
                <button type="button" onClick={() => setConfirmApprove(false)} disabled={!!busy} className={secondaryBtn}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <button type="button" onClick={() => void save(false)} disabled={!!busy} className="inline-flex items-center gap-2 text-sm font-semibold bg-pedi-600 text-white px-4 py-2 rounded-xl hover:bg-pedi-700 disabled:opacity-40">
                <Save className="w-4 h-4" />
                {busy === 'save' ? 'Saving…' : 'Save draft'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmApprove(true)}
                disabled={!!busy || hasPlaceholders || !fields.recipientEmail.trim()}
                title={hasPlaceholders ? 'Fill in the [square-bracket] details first' : !fields.recipientEmail.trim() ? 'Add the recipient email first' : undefined}
                className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30 px-4 py-2 rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-500/10 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="w-4 h-4" />
                Approve…
              </button>
              {saved && (
                <button type="button" onClick={() => void discard()} disabled={!!busy} className="ml-auto inline-flex items-center gap-2 text-sm font-medium text-red-600 dark:text-red-400 px-3 py-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-500/10 disabled:opacity-40">
                  <Trash2 className="w-4 h-4" />
                  Discard draft
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
