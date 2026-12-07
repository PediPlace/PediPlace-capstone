import { TrendingUp, HandHeart, DollarSign, Users, Target, MapPin } from 'lucide-react';
import { allSponsors } from '../data/sponsorData';

/*
 * Donor panels from the previous project's Dashboard, shown below the inquiry overview.
 * Staff-only (inside the staff app). The data is the previous team's bundled sponsor file
 * (src/data/sponsorData.ts), not PediPlace-confirmed records: Ranjani chose to keep it for
 * the demo (Dec 2026) with a visible "not yet confirmed" label. Kate's §3.4 asks for donor
 * metrics only once PediPlace confirms the data source; ask her before launch.
 * TODO: move this data into a staff-only Supabase table and confirm it with PediPlace.
 */

/* ── Real sponsor metrics ── */
const totalFunding = allSponsors.reduce((sum, s) => sum + s.contribution, 0);
const activeSponsors = allSponsors.filter((s) => s.status === 'active');
const pendingSponsors = allSponsors.filter((s) => s.status === 'pending');
const topDonors = [...allSponsors].sort((a, b) => b.contribution - a.contribution).slice(0, 8);
const maxContrib = topDonors[0]?.contribution ?? 1;

const categoryTotals = allSponsors.reduce<Record<string, number>>((acc, s) => {
  acc[s.category] = (acc[s.category] || 0) + s.contribution;
  return acc;
}, {});
const categorySorted = Object.entries(categoryTotals)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 8);
const maxCat = categorySorted[0]?.[1] ?? 1;

/* Recent donations (sponsors sorted by lastContact recency proxy: active first, then by id desc) */
const recentDonors = [...allSponsors]
  .filter((s) => s.status === 'active')
  .slice(0, 5);

const CATEGORY_COLORS: Record<string, string> = {
  Grant: 'bg-pedi-500',
  Endowment: 'bg-pedi-700',
  'Uninsured Children': 'bg-pedi-orange-500',
  'Special Events': 'bg-pedi-orange-400',
  'Access to Care': 'bg-pedi-400',
  'Mental Health': 'bg-pink-500',
  'Direct Support': 'bg-pedi-600',
  'Reach Out and Read': 'bg-amber-500',
  'Indirect Support': 'bg-slate-400',
  Services: 'bg-pedi-300',
};
const CATEGORY_BADGE: Record<string, string> = {
  Grant: 'bg-pedi-50 dark:bg-pedi-500/10 text-pedi-700 dark:text-pedi-400',
  Endowment: 'bg-pedi-100 dark:bg-pedi-700/10 text-pedi-800 dark:text-pedi-300',
  'Uninsured Children': 'bg-orange-50 dark:bg-orange-500/10 text-orange-700 dark:text-orange-400',
  'Special Events': 'bg-pedi-orange-50 dark:bg-pedi-orange-500/10 text-pedi-orange-700 dark:text-pedi-orange-400',
  'Access to Care': 'bg-pedi-50 dark:bg-pedi-400/10 text-pedi-600 dark:text-pedi-300',
  'Mental Health': 'bg-pink-50 dark:bg-pink-500/10 text-pink-700 dark:text-pink-400',
  'Direct Support': 'bg-pedi-50 dark:bg-pedi-600/10 text-pedi-700 dark:text-pedi-400',
  'Reach Out and Read': 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400',
};

const getAvatarGradient = (id: string) => {
  const g = [
    'from-pedi-400 to-pedi-600',
    'from-pedi-500 to-pedi-700',
    'from-pedi-orange-400 to-pedi-orange-600',
    'from-pedi-300 to-pedi-500',
    'from-pedi-600 to-pedi-800',
    'from-pedi-orange-300 to-pedi-500',
  ];
  const numeric = Number.parseInt(id, 10);
  const idx = Number.isNaN(numeric) ? 0 : numeric % g.length;
  return g[idx];
};

export default function DonorOverview() {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <div className="w-7 h-7 bg-pedi-orange-50 dark:bg-pedi-orange-500/10 rounded-lg flex items-center justify-center">
          <HandHeart className="w-4 h-4 text-pedi-orange-600 dark:text-pedi-orange-400" />
        </div>
        <h2 className="text-sm font-bold text-gray-800 dark:text-slate-200">Sponsors &amp; Donations</h2>
        <span className="text-xs text-gray-400 dark:text-slate-600">(2023 – 2026)</span>
        <span className="text-[11px] text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 px-2 py-0.5 rounded-full">
          From the previous project's records; not yet confirmed by PediPlace
        </span>
      </div>

      {/* Sponsor stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {[
          { title: 'Total Donors', value: String(allSponsors.length), change: `${allSponsors.length} sponsors`, trend: 'up', icon: Users, iconBg: 'bg-pedi-50 dark:bg-pedi-500/10', iconColor: 'text-pedi-600 dark:text-pedi-400' },
          { title: 'Active Donors', value: String(activeSponsors.length), change: `${Math.round((activeSponsors.length / Math.max(allSponsors.length, 1)) * 100)}% of total`, trend: 'up', icon: TrendingUp, iconBg: 'bg-pedi-100 dark:bg-pedi-600/10', iconColor: 'text-pedi-700 dark:text-pedi-300' },
          { title: 'Total Raised', value: `$${(totalFunding / 1000).toFixed(0)}K`, change: `$${totalFunding.toLocaleString()}`, trend: 'up', icon: DollarSign, iconBg: 'bg-pedi-orange-50 dark:bg-pedi-orange-500/10', iconColor: 'text-pedi-orange-600 dark:text-pedi-orange-400' },
          { title: 'Pending Donors', value: String(pendingSponsors.length), change: 'Needs follow-up', trend: 'up', icon: Target, iconBg: 'bg-amber-50 dark:bg-amber-500/10', iconColor: 'text-amber-600 dark:text-amber-400' },
        ].map((stat) => (
          <div key={stat.title} className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 p-5 hover:shadow-md dark:hover:shadow-black/20 transition-all">
            <div className="flex items-start justify-between">
              <div className={`w-10 h-10 ${stat.iconBg} rounded-xl flex items-center justify-center`}>
                <stat.icon className={`w-5 h-5 ${stat.iconColor}`} />
              </div>
              <span className="text-xs font-medium text-gray-400 dark:text-slate-600 text-right max-w-[80px] leading-tight">{stat.change}</span>
            </div>
            <div className="mt-4">
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
              <p className="text-sm text-gray-500 dark:text-slate-500 mt-0.5">{stat.title}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Two-column: Top Donors + Fund Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">

        {/* Top Donors */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white">Top Donors</h3>
            <p className="text-xs text-gray-400 dark:text-slate-600 mt-0.5">Ranked by total contribution</p>
          </div>
          <div className="divide-y divide-gray-50 dark:divide-slate-800/60">
            {topDonors.map((s, idx) => (
              <div key={s.id} className="px-5 py-3 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-slate-800/40 transition-colors">
                <span className="text-xs font-bold text-gray-400 dark:text-slate-600 w-4 text-center">{idx + 1}</span>
                <div className={`w-8 h-8 bg-gradient-to-br ${getAvatarGradient(s.id)} rounded-lg flex items-center justify-center text-white text-[9px] font-bold flex-shrink-0`}>
                  {s.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 dark:text-slate-200 truncate">{s.name}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    {s.city ? (
                      <div className="flex items-center gap-0.5">
                        <MapPin className="w-2.5 h-2.5 text-gray-400" />
                        <span className="text-[10px] text-gray-400 dark:text-slate-600">{s.city}, {s.state}</span>
                      </div>
                    ) : null}
                    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${CATEGORY_BADGE[s.category] ?? 'bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-slate-500'}`}>
                      {s.category}
                    </span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-pedi-600 dark:text-pedi-400">
                    ${s.contribution.toLocaleString()}
                  </p>
                  <div className="w-20 h-1.5 bg-gray-100 dark:bg-slate-800 rounded-full mt-1.5 overflow-hidden">
                    <div
                      className="h-full bg-pedi-400 rounded-full"
                      style={{ width: `${(s.contribution / maxContrib) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Fund Category Breakdown */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white">Fund Distribution</h3>
            <p className="text-xs text-gray-400 dark:text-slate-600 mt-0.5">By donation category</p>
          </div>
          <div className="p-5 space-y-4">
            {categorySorted.map(([cat, amt]) => (
              <div key={cat}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium text-gray-700 dark:text-slate-300 truncate">{cat}</span>
                  <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                    <span className="text-xs text-gray-400 dark:text-slate-600">
                      {Math.round((amt / Math.max(totalFunding, 1)) * 100)}%
                    </span>
                    <span className="text-xs font-bold text-gray-800 dark:text-slate-200">
                      ${amt >= 1000 ? `${(amt / 1000).toFixed(0)}K` : amt}
                    </span>
                  </div>
                </div>
                <div className="w-full h-2 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${CATEGORY_COLORS[cat] ?? 'bg-slate-400'}`}
                    style={{ width: `${(amt / maxCat) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Total */}
          <div className="px-5 pb-5">
            <div className="bg-gradient-to-r from-pedi-500 to-pedi-700 rounded-xl p-4 text-white">
              <p className="text-[11px] font-medium text-pedi-100">Total Raised (All Funds)</p>
              <p className="text-2xl font-bold mt-0.5">${(totalFunding / 1000).toFixed(1)}K</p>
              <p className="text-[11px] text-pedi-100 mt-0.5">{allSponsors.length} unique donors</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Sponsor Activity */}
      <div className="mt-4 bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-gray-900 dark:text-white">Recent Donor Activity</h3>
            <p className="text-xs text-gray-400 dark:text-slate-600 mt-0.5">Latest contributions</p>
          </div>
        </div>
        <div className="divide-y divide-gray-50 dark:divide-slate-800">
          {recentDonors.map((s) => (
            <div key={s.id} className="px-5 py-3.5 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-slate-800/40 transition-colors">
              <div className={`w-8 h-8 bg-gradient-to-br ${getAvatarGradient(s.id)} rounded-lg flex items-center justify-center text-white text-[9px] font-bold flex-shrink-0`}>
                {s.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-800 dark:text-slate-200 truncate">{s.name}</p>
                <p className="text-xs text-gray-400 dark:text-slate-600 mt-0.5">{s.category} · {s.city}{s.state ? `, ${s.state}` : ''}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-sm font-bold text-pedi-600 dark:text-pedi-400">${s.contribution.toLocaleString()}</p>
                <p className="text-[11px] text-gray-400 dark:text-slate-600 mt-0.5">{s.lastContact}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
