import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_URL } from './publicConfig';

function isConfiguredValue(value: string | undefined): value is string {
  return Boolean(value && !value.includes('YOUR_'));
}

export const isSupabaseConfigured =
  isConfiguredValue(PUBLIC_SUPABASE_URL) && isConfiguredValue(PUBLIC_SUPABASE_ANON_KEY);

export const supabase: SupabaseClient | null =
  isConfiguredValue(PUBLIC_SUPABASE_URL) && isConfiguredValue(PUBLIC_SUPABASE_ANON_KEY)
    ? createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY)
    : null;
