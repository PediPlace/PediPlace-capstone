import { useEffect, useState } from 'react';
import { Inbox, Clock, AlertCircle, CheckCircle2, Mail, ArrowRight, Lock } from 'lucide-react';
import { AuthUser } from './LoginPage';
import { INQUIRY_STATUS_LABELS, INTEREST_LABELS } from '../lib/staffInquiries';
import { countBy, loadStaffStats, type StaffStats } from '../lib/staffStats';
import DonorOverview from './DonorOverview';

/*
 * First screen after staff sign-in (docs/approved-content.md §3, "Internal home screen"):
 * new inquiries, inquiries awaiting follow-up, open and completed follow-ups, basic counts.
 * Below that, the previous project's donor panels (DonorOverview), labelled as unconfirmed.
 */

interface DashboardProps {
  user: AuthUser;
  onNavigate: (tab: string) => void;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default function Dashboard({ user, onNavigate }: DashboardProps) {
  const [stats, setStats] = useState<StaffStats | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadStaffStats(user.canViewInquiries)
      .then((s) => { if (!cancelled) setStats(s); })
      .catch(() => { if (!cancelled) setError(true); });
    return () => { cancelled = true; };
  }, [user.canViewInquiries]);

  const inquiries = stats?.inquiries ?? null;
  const byStatus = inquiries ? countBy(inquiries, (q) => q.status) : null;
  const newest = inquiries?.filter((q) => q.status === 'new').slice(0, 5) ?? [];
  const pendingDrafts = stats?.drafts.filter((d) => d.status === 'draft').slice(0, 5) ?? [];

  const tiles = byStatus
    ? [
        { label: 'New inquiries', value: byStatus.new ?? 0, icon: Inbox, tint: 'text-blue-600 bg-blue-50 dark:bg-blue-500/10 dark:text-blue-300' },
        { label: 'In progress', value: byStatus.in_progress ?? 0, icon: Clock, tint: 'text-amber-600 bg-amber-50 dark:bg-amber-500/10 dark:text-amber-300' },
        { label: 'Awaiting follow-up', value: byStatus.follow_up_needed ?? 0, icon: AlertCircle, tint: 'text-rose-600 bg-rose-50 dark:bg-rose-500/10 dark:text-rose-300' },
        { label: 'Completed', value: byStatus.completed ?? 0, icon: CheckCircle2, tint: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 dark:text-emerald-300' },
      ]
    : [];

  const card = 'bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-2xl p-5';
  const linkBtn = 'inline-flex items-center gap-1 text-xs font-semibold text-pedi-700 dark:text-pedi-300 hover:underline';

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-slate-950">
      <div className="max-w-6xl mx-auto px-6 py-6 space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Welcome, {user.firstName}</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">Here's what needs attention today.</p>
        </div>

        {error ? (
          <p className="text-sm text-red-600 dark:text-red-400">Couldn't load the dashboard. Refresh the page to try again.</p>
        ) : !stats ? (
          <p className="text-sm text-gray-500 dark:text-slate-400">Loading…</p>
        ) : (
          <>
            {inquiries ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {tiles.map((t) => (
                  <button
                    key={t.label}
                    type="button"
                    onClick={() => onNavigate('inquiries')}
                    className="text-left bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-2xl p-4 hover:border-pedi-300 transition-colors"
                  >
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${t.tint}`}>
                      <t.icon className="w-4 h-4" />
                    </div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white mt-3">{t.value}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400">{t.label}</p>
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-3 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-2xl p-4">
                <Lock className="w-5 h-5 text-gray-400" />
                <p className="text-sm text-gray-600 dark:text-slate-300">
                  External inquiries are visible only to the staff responsible for follow-up.
                </p>
              </div>
            )}

            <div className="grid lg:grid-cols-2 gap-4">
              {inquiries && (
                <div className={card}>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-semibold text-gray-800 dark:text-slate-200">New inquiries</h2>
                    <button type="button" onClick={() => onNavigate('inquiries')} className={linkBtn}>
                      All inquiries <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {newest.length === 0 ? (
                    <p className="text-sm text-gray-500 dark:text-slate-400">No new inquiries. You're all caught up.</p>
                  ) : (
                    <ul className="divide-y divide-gray-100 dark:divide-slate-800">
                      {newest.map((q) => (
                        <li key={q.id} className="py-2.5 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-gray-900 dark:text-slate-100 truncate">{q.name}</p>
                            <p className="text-xs text-gray-500 dark:text-slate-400 truncate">{INTEREST_LABELS[q.interestType]} · {q.description}</p>
                          </div>
                          <span className="text-xs text-gray-400 dark:text-slate-500 whitespace-nowrap">{formatDate(q.createdAt)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              <div className={card}>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-semibold text-gray-800 dark:text-slate-200">Email drafts awaiting approval</h2>
                  <button type="button" onClick={() => onNavigate('outreach')} className={linkBtn}>
                    Outreach <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                {pendingDrafts.length === 0 ? (
                  <p className="text-sm text-gray-500 dark:text-slate-400">No drafts waiting.</p>
                ) : (
                  <ul className="divide-y divide-gray-100 dark:divide-slate-800">
                    {pendingDrafts.map((d) => (
                      <li key={d.id} className="py-2.5 flex items-center justify-between gap-3">
                        <div className="min-w-0 flex items-center gap-2">
                          <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-gray-900 dark:text-slate-100 truncate">{d.recipientName || 'No recipient yet'}</p>
                            <p className="text-xs text-gray-500 dark:text-slate-400 truncate">{d.subject}</p>
                          </div>
                        </div>
                        <span className="text-xs text-gray-400 dark:text-slate-500 whitespace-nowrap">{formatDate(d.updatedAt)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {byStatus && inquiries && inquiries.length > 0 && (
              <p className="text-xs text-gray-400 dark:text-slate-500">
                {inquiries.length} {inquiries.length === 1 ? 'inquiry' : 'inquiries'} in total · {Object.entries(byStatus).map(([s, n]) => `${INQUIRY_STATUS_LABELS[s as keyof typeof INQUIRY_STATUS_LABELS]}: ${n}`).join(' · ')}.
               
              </p>
            )}
          </>
        )}

        <DonorOverview />
      </div>
    </div>
  );
}
