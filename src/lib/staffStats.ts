import { listInquiries, type StaffInquiry } from './staffInquiries';
import { listDrafts, type OutreachDraft } from './outreachDrafts';

/*
 * Data for the Dashboard. Only counts from rows the app actually stores
 * (docs/approved-content.md §3.4: no estimates, no metrics from data we don't collect).
 * The database decides what each person sees: inquiries only for staff with inquiry
 * access, drafts for their author plus inquiry staff.
 */
export interface StaffStats {
  /* null when this account has no inquiry access */
  inquiries: StaffInquiry[] | null;
  drafts: OutreachDraft[];
}

export async function loadStaffStats(canViewInquiries: boolean): Promise<StaffStats> {
  const [inquiries, drafts] = await Promise.all([
    canViewInquiries ? listInquiries() : Promise.resolve(null),
    listDrafts(),
  ]);
  return { inquiries, drafts };
}

export function countBy<T, K extends string>(items: T[], key: (item: T) => K): Record<K, number> {
  const out = {} as Record<K, number>;
  for (const item of items) out[key(item)] = (out[key(item)] ?? 0) + 1;
  return out;
}
