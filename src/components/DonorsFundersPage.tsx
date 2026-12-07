import { useMemo, useState } from 'react';
import { Landmark, Search, AlertTriangle, ExternalLink, Mail, MapPin } from 'lucide-react';
import { curatedFunders, type CuratedFunder } from '../data/curatedFunders';

/*
 * Donors & Funders (docs/approved-content.md §3.2): read-only view of the 25-funder list
 * carried over from the previous project. Shari is reviewing it; until her checked
 * version arrives, src/data/curatedFunders.ts is not edited (CLAUDE.md) and the list is
 * shown with a "not reviewed" warning. No prospecting pipeline or stages (Kate).
 * TODO: after Shari's review, move the list into a staff-only Supabase table.
 */

const TYPE_LABELS: Record<CuratedFunder['type'], string> = {
  foundation: 'Foundation',
  corporate: 'Corporate',
  government: 'Government',
  community: 'Community',
  ngo: 'Nonprofit',
};

type TypeFilter = CuratedFunder['type'] | 'all';

export default function DonorsFundersPage() {
  const [query, setQuery] = useState('');
  const [type, setType] = useState<TypeFilter>('all');

  const types = useMemo(
    () => (Object.keys(TYPE_LABELS) as CuratedFunder['type'][]).filter((t) => curatedFunders.some((f) => f.type === t)),
    []
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return curatedFunders.filter(
      (f) =>
        (type === 'all' || f.type === type) &&
        (!q || [f.name, f.location, f.description, ...f.tags].some((v) => v.toLowerCase().includes(q)))
    );
  }, [query, type]);

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-slate-950">
      <div className="max-w-6xl mx-auto px-6 py-6 space-y-5">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-pedi-400 to-pedi-600 flex items-center justify-center shadow-md shadow-pedi-500/20 flex-shrink-0">
            <Landmark className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Donors &amp; Funders</h1>
            <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">
              The {curatedFunders.length}-funder list from the previous project. Read-only and staff-only.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-2xl p-4">
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-amber-900 dark:text-amber-200">
            <span className="font-semibold">Not reviewed yet.</span> Shari is checking this list for organizations or details to
            remove or update. Don't use it for outreach until her reviewed version is in place. Grant ranges and contacts come
            from public sources and may be out of date.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <label htmlFor="funder-search" className="sr-only">Search funders</label>
            <input
              id="funder-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, location or focus"
              className="w-full text-sm border border-gray-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2 bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-200 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pedi-400"
            />
          </div>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by type">
            {(['all', ...types] as TypeFilter[]).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={type === t}
                onClick={() => setType(t)}
                className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
                  type === t
                    ? 'bg-pedi-600 text-white border-pedi-600'
                    : 'bg-white dark:bg-slate-900 text-gray-600 dark:text-slate-300 border-gray-200 dark:border-slate-700 hover:border-pedi-300'
                }`}
              >
                {t === 'all' ? 'All' : TYPE_LABELS[t]}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-gray-500 dark:text-slate-400">
          Showing {visible.length} of {curatedFunders.length}
        </p>

        {visible.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-slate-400 text-center py-12">No funders match your search.</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {visible.map((f) => (
              <div key={f.id} className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-2xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-semibold text-gray-900 dark:text-white">{f.name}</h2>
                    <p className="flex items-center gap-1 text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                      <MapPin className="w-3 h-3 flex-shrink-0" />
                      {f.location}
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 whitespace-nowrap">
                    {TYPE_LABELS[f.type]}
                  </span>
                </div>
                <p className="text-sm text-gray-700 dark:text-slate-300 mt-3">{f.description}</p>
                <dl className="grid grid-cols-2 gap-2 mt-3 text-xs">
                  <div>
                    <dt className="text-gray-400 dark:text-slate-500">Grant range</dt>
                    <dd className="text-gray-800 dark:text-slate-200 font-medium">{f.grantRange}</dd>
                  </div>
                  <div>
                    <dt className="text-gray-400 dark:text-slate-500">Source</dt>
                    <dd className="text-gray-800 dark:text-slate-200 font-medium">{f.source}</dd>
                  </div>
                </dl>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {f.tags.map((t) => (
                    <span key={t} className="text-[11px] px-2 py-0.5 rounded-full bg-pedi-50 dark:bg-pedi-500/10 text-pedi-700 dark:text-pedi-300">
                      {t}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap gap-4 mt-4 pt-3 border-t border-gray-100 dark:border-slate-800 text-xs">
                  <a href={f.websiteUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-blue-600 dark:text-cyan-400 hover:underline">
                    <ExternalLink className="w-3.5 h-3.5" />
                    {f.website}
                  </a>
                  {f.email && (
                    <span className="inline-flex items-center gap-1 text-gray-600 dark:text-slate-300">
                      <Mail className="w-3.5 h-3.5" />
                      {f.email}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
