import { supabase } from './supabase';

export type StaffRole = 'admin' | 'team' | 'viewer';

export interface AuthUser {
  email: string;
  firstName: string;
  lastName: string;
  role: StaffRole;
  /* Only staff an admin has given inquiry access (Shari and Angelica) */
  canViewInquiries: boolean;
}

/* The old hardcoded login stored the user here. Cleared so it can't be reused. */
const LEGACY_AUTH_KEY = 'pediplace_auth_user';

export function clearLegacyLogin() {
  try { localStorage.removeItem(LEGACY_AUTH_KEY); } catch { /* ignore */ }
}

/*
 * The signed-in staff member, from Supabase Auth plus their row in `profiles`.
 * Returns null when nobody is signed in or the account has no profile.
 */
export async function loadStaffUser(): Promise<AuthUser | null> {
  if (!supabase) return null;
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return null;

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('email, full_name, role, can_view_inquiries')
    .eq('id', session.user.id)
    .maybeSingle();
  if (error || !profile) return null;

  const email: string = profile.email || session.user.email || '';
  const [firstName = '', ...rest] = (profile.full_name as string).trim().split(/\s+/);
  return {
    email,
    // Sidebar shows initials, so never leave the first name empty
    firstName: firstName || email.split('@')[0] || 'Staff',
    lastName: rest.join(' '),
    role: profile.role as StaffRole,
    canViewInquiries: profile.can_view_inquiries === true,
  };
}

export async function signIn(email: string, password: string): Promise<AuthUser> {
  if (!supabase) throw new Error('not_configured');
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error('invalid_credentials');

  const user = await loadStaffUser();
  if (!user) {
    // Signed in, but not set up as staff: don't leave a half-open session behind
    await supabase.auth.signOut();
    throw new Error('no_profile');
  }
  return user;
}

export async function signOut() {
  if (supabase) await supabase.auth.signOut();
}

export const MIN_PASSWORD_LENGTH = 8;

/*
 * Checks the current password first, so someone using an unlocked computer
 * can't change a staff member's password.
 */
export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  if (!supabase) throw new Error('not_configured');
  const { data: { session } } = await supabase.auth.getSession();
  const email = session?.user.email;
  if (!email) throw new Error('signed_out');

  const check = await supabase.auth.signInWithPassword({ email, password: currentPassword });
  if (check.error) throw new Error('wrong_current');

  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw new Error(error.code === 'weak_password' ? 'weak' : error.code === 'same_password' ? 'same' : 'failed');
}
