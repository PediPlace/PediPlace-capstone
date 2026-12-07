import { useCallback, useEffect, useMemo, useState } from 'react';
import { Inbox, Lock, Mail, Phone, Building2, RefreshCw, StickyNote, Send, PenLine } from 'lucide-react';
import { AuthUser } from './LoginPage';
import {
  INQUIRY_STATUSES,
  INTEREST_LABELS,
  INQUIRY_STATUS_LABELS,
  NOTE_MAX_LENGTH,
  addNote,
  listInquiries,
  listNotes,
  updateInquiryStatus,
  type InquiryNote,
  type InquiryStatus,
  type StaffInquiry,
} from '../lib/staffInquiries';

const STATUS_STYLES: Record<InquiryStatus, string> = {
  new: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-300 dark:border-blue-500/20',
  in_progress: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20',
  follow_up_needed: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/20',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20',
};

type Filter = InquiryStatus | 'all';

function formatDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

function StatusBadge({ status }: { status: InquiryStatus }) {
  return (
    <span className={`inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-full border whitespace-nowrap ${STATUS_STYLES[status]}`}>
      {INQUIRY_STATUS_LABELS[status]}
    </span>
  );
}

interface ExternalInquiriesPageProps {
  user: AuthUser;
  onDraftEmail: (inquiry: StaffInquiry) => void;
}

export default function ExternalInquiriesPage({ user, onDraftEmail }: ExternalInquiriesPageProps) {
  const [inquiries, setInquiries] = useState<StaffInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setInquiries(await listInquiries());
      setLoadError(false);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user.canViewInquiries) return;
    void refresh();
    const onFocus = () => void refresh();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [refresh, user.canViewInquiries]);

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: inquiries.length, new: 0, in_progress: 0, follow_up_needed: 0, completed: 0 };
    for (const i of inquiries) c[i.status] += 1;
    return c;
  }, [inquiries]);

  const visible = filter === 'all' ? inquiries : inquiries.filter((i) => i.status === filter);
  const selected = inquiries.find((i) => i.id === selectedId) ?? null;

  const handleUpdated = (updated: StaffInquiry) => {
    setInquiries((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
  };

  if (!user.canViewInquiries) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50 dark:bg-slate-950 p-6">
        <div className="text-center max-w-sm">
          <div className="w-14 h-14 bg-gray-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Lock className="w-6 h-6 text-gray-400 dark:text-slate-500" />
          </div>
          <h2 className="text-base font-semibold text-gray-800 dark:text-slate-200 mb-1.5">No access to inquiries</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400">
            External inquiries are visible only to the staff responsible for follow-up. Ask an admin if you need access.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-gray-50 dark:bg-slate-950">
      {/* Header */}
      <div className="px-6 pt-6 pb-4 border-b border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-pedi-400 to-pedi-600 flex items-center justify-center shadow-md shadow-pedi-500/20 flex-shrink-0">
              <Inbox className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">External Inquiries</h1>
              <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">
                Volunteer and in-kind interest forms from the public assistant. Staff-only.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={loading}
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-slate-300 border border-gray-200 dark:border-slate-700 px-3 py-2 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Status filter */}
        <div className="flex flex-wrap gap-2 mt-4" role="tablist" aria-label="Filter by status">
          {(['all', ...INQUIRY_STATUSES] as Filter[]).map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
                filter === f
                  ? 'bg-pedi-600 text-white border-pedi-600'
                  : 'bg-white dark:bg-slate-900 text-gray-600 dark:text-slate-300 border-gray-200 dark:border-slate-700 hover:border-pedi-300'
              }`}
            >
              {f === 'all' ? 'All' : INQUIRY_STATUS_LABELS[f]} ({counts[f]})
            </button>
          ))}
        </div>
      </div>

      {loadError ? (
        <div className="flex-1 flex items-center justify-center p-6">
          <p className="text-sm text-red-600 dark:text-red-400">
            Couldn't load inquiries. Check your connection and press Refresh.
          </p>
        </div>
      ) : (
        <div className="flex-1 flex overflow-hidden">
          {/* List */}
          <div className="w-[22rem] flex-shrink-0 border-r border-gray-200 dark:border-slate-800 overflow-y-auto bg-white dark:bg-slate-900">
            {visible.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-slate-400 text-center px-6 py-12">
                {loading ? 'Loading…' : filter === 'all' ? 'No inquiries yet.' : 'No inquiries with this status.'}
              </p>
            ) : (
              <ul>
                {visible.map((inq) => (
                  <li key={inq.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(inq.id)}
                      className={`w-full text-left px-4 py-3 border-b border-gray-100 dark:border-slate-800 transition-colors ${
                        inq.id === selectedId
                          ? 'bg-pedi-50 dark:bg-pedi-500/10'
                          : 'hover:bg-gray-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-gray-900 dark:text-slate-100 truncate">{inq.name}</span>
                        <StatusBadge status={inq.status} />
                      </div>
                      <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                        {INTEREST_LABELS[inq.interestType]} · {formatDate(inq.createdAt)}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-slate-300 mt-1 line-clamp-2">{inq.description}</p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Detail */}
          <div className="flex-1 overflow-y-auto">
            {selected ? (
              <InquiryDetail key={selected.id} inquiry={selected} onUpdated={handleUpdated} onDraftEmail={onDraftEmail} />
            ) : (
              <div className="h-full flex items-center justify-center p-6">
                <p className="text-sm text-gray-500 dark:text-slate-400">Choose an inquiry to see the details.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function InquiryDetail({
  inquiry,
  onUpdated,
  onDraftEmail,
}: {
  inquiry: StaffInquiry;
  onUpdated: (i: StaffInquiry) => void;
  onDraftEmail: (i: StaffInquiry) => void;
}) {
  const [statusSaving, setStatusSaving] = useState(false);
  const [statusError, setStatusError] = useState(false);
  const [notes, setNotes] = useState<InquiryNote[]>([]);
  const [notesLoading, setNotesLoading] = useState(true);
  const [notesError, setNotesError] = useState(false);
  const [draft, setDraft] = useState('');
  const [noteSaving, setNoteSaving] = useState(false);
  const [noteError, setNoteError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    listNotes(inquiry.id)
      .then((n) => { if (!cancelled) setNotes(n); })
      .catch(() => { if (!cancelled) setNotesError(true); })
      .finally(() => { if (!cancelled) setNotesLoading(false); });
    return () => { cancelled = true; };
  }, [inquiry.id]);

  const changeStatus = async (status: InquiryStatus) => {
    if (status === inquiry.status) return;
    setStatusSaving(true);
    setStatusError(false);
    try {
      onUpdated(await updateInquiryStatus(inquiry.id, status));
    } catch {
      setStatusError(true);
    } finally {
      setStatusSaving(false);
    }
  };

  const submitNote = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = draft.trim();
    if (!body || noteSaving) return;
    setNoteSaving(true);
    setNoteError(false);
    try {
      const note = await addNote(inquiry.id, body);
      setNotes((prev) => [...prev, note]);
      setDraft('');
    } catch {
      setNoteError(true);
    } finally {
      setNoteSaving(false);
    }
  };

  const card = 'bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-2xl p-5';
  const label = 'text-[11px] font-semibold uppercase tracking-wide text-gray-400 dark:text-slate-500';

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-4">
      {/* Summary and status */}
      <div className={card}>
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">{inquiry.name}</h2>
            <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">
              {INTEREST_LABELS[inquiry.interestType]} · Received {formatDate(inquiry.createdAt)}
              {inquiry.language === 'es' && ' · Submitted in Spanish'}
            </p>
          </div>
          <div>
            <label htmlFor="inquiry-status" className={label}>Status</label>
            <select
              id="inquiry-status"
              value={inquiry.status}
              disabled={statusSaving}
              onChange={(e) => void changeStatus(e.target.value as InquiryStatus)}
              className="block mt-1 text-sm border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-2 bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-pedi-400 disabled:opacity-60"
            >
              {INQUIRY_STATUSES.map((s) => (
                <option key={s} value={s}>{INQUIRY_STATUS_LABELS[s]}</option>
              ))}
            </select>
            {statusError && <p className="text-xs text-red-600 dark:text-red-400 mt-1">Couldn't save. Try again.</p>}
            <button
              type="button"
              onClick={() => onDraftEmail(inquiry)}
              className="mt-2 w-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-pedi-700 dark:text-pedi-300 border border-pedi-200 dark:border-pedi-500/30 px-3 py-1.5 rounded-xl hover:bg-pedi-50 dark:hover:bg-pedi-500/10"
            >
              <PenLine className="w-3.5 h-3.5" />
              Draft email
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-3 mt-5">
          <a href={`mailto:${inquiry.email}`} className="flex items-center gap-2 text-sm text-blue-600 dark:text-cyan-400 hover:underline min-w-0">
            <Mail className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">{inquiry.email}</span>
          </a>
          <a href={`tel:${inquiry.phone.replace(/[^\d+]/g, '')}`} className="flex items-center gap-2 text-sm text-blue-600 dark:text-cyan-400 hover:underline">
            <Phone className="w-4 h-4 flex-shrink-0" />
            {inquiry.phone}
          </a>
          <span className="flex items-center gap-2 text-sm text-gray-700 dark:text-slate-300 min-w-0">
            <Building2 className="w-4 h-4 flex-shrink-0 text-gray-400" />
            <span className="truncate">{inquiry.organization || 'No organization given'}</span>
          </span>
        </div>
      </div>

      {/* What they submitted */}
      <div className={card}>
        <p className={label}>How they'd like to help</p>
        <p className="text-sm text-gray-800 dark:text-slate-200 mt-1 whitespace-pre-wrap">{inquiry.description}</p>
        {inquiry.additional && (
          <>
            <p className={`${label} mt-4`}>Additional information</p>
            <p className="text-sm text-gray-800 dark:text-slate-200 mt-1 whitespace-pre-wrap">{inquiry.additional}</p>
          </>
        )}
      </div>

      {/* Internal notes */}
      <div className={card}>
        <div className="flex items-center gap-2 mb-3">
          <StickyNote className="w-4 h-4 text-pedi-500" />
          <h3 className="text-sm font-semibold text-gray-800 dark:text-slate-200">Internal notes</h3>
          <span className="text-xs text-gray-400 dark:text-slate-500">Staff-only. Notes can't be edited or deleted.</span>
        </div>

        {notesLoading ? (
          <p className="text-sm text-gray-500 dark:text-slate-400">Loading notes…</p>
        ) : notesError ? (
          <p className="text-sm text-red-600 dark:text-red-400">Couldn't load notes.</p>
        ) : notes.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-slate-400">No notes yet.</p>
        ) : (
          <ul className="space-y-3">
            {notes.map((n) => (
              <li key={n.id} className="border-l-2 border-pedi-200 dark:border-pedi-500/30 pl-3">
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  <span className="font-semibold text-gray-700 dark:text-slate-300">{n.authorName || 'Staff member'}</span>
                  {' · '}
                  {formatDate(n.createdAt)}
                </p>
                <p className="text-sm text-gray-800 dark:text-slate-200 mt-0.5 whitespace-pre-wrap">{n.body}</p>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={(e) => void submitNote(e)} className="mt-4">
          <label htmlFor="new-note" className="sr-only">Add a note</label>
          <textarea
            id="new-note"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={NOTE_MAX_LENGTH}
            rows={3}
            placeholder="Add a note, e.g. called back, left a voicemail"
            className="w-full text-sm border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-2 bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-200 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pedi-400"
          />
          <div className="flex items-center justify-between mt-2">
            <span className={`text-xs ${noteError ? 'text-red-600 dark:text-red-400' : 'text-gray-400 dark:text-slate-500'}`}>
              {noteError ? "Couldn't save the note. Try again." : 'No patient or health information.'}
            </span>
            <button
              type="submit"
              disabled={!draft.trim() || noteSaving}
              className="inline-flex items-center gap-2 text-sm font-semibold bg-pedi-600 text-white px-4 py-2 rounded-xl hover:bg-pedi-700 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
              {noteSaving ? 'Saving…' : 'Add note'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
