// Supabase handles the database and logins (BRIEF.md, Tech stack).
// Keys come from environment variables — never commit them. Copy .env.example to .env.local.
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** null until the Supabase project is set up; the app works fully offline without it. */
export const supabase = url && anonKey ? createClient(url, anonKey) : null;
