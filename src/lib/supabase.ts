import { createClient } from '@supabase/supabase-js';

/*
 * Browser Supabase client. Both values are public by design (VITE_ means public):
 * what staff can read or change is enforced by the database's access rules
 * (supabase/migrations/0001_init.sql), not by hiding this key.
 * Never put the secret (service-role) key here; it belongs only in netlify/functions.
 */
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

/* null when the values are missing, so the public site still works without them */
export const supabase = url && publishableKey ? createClient(url, publishableKey) : null;
