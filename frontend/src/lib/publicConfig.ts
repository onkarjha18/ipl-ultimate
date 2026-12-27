/**
 * Safe public runtime configuration.
 * All values here are intentionally public client identifiers (protected by RLS on Supabase).
 * NEVER place service_role keys, database passwords, or JWT secrets in frontend code.
 * Environment variables (VITE_*) always take priority when provided.
 */
const IS_LOCALHOST =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

const DEFAULT_PROD_BACKEND = 'https://ipl-ultimate-backend.onrender.com';
const DEFAULT_LOCAL_BACKEND = 'http://localhost:4000';
const DEFAULT_SUPABASE_URL = 'https://xiykwrmrkbjwbcgrxqrs.supabase.co';
const DEFAULT_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_B-XwvuiNhijkJL5SY-F0xA_LJKzRsJO';

export const PUBLIC_API_URL = (
  import.meta.env.VITE_API_URL?.trim() ||
  (IS_LOCALHOST ? DEFAULT_LOCAL_BACKEND : DEFAULT_PROD_BACKEND)
).replace(/\/$/, '');

export const PUBLIC_SOCKET_URL = (
  import.meta.env.VITE_SOCKET_URL?.trim() || PUBLIC_API_URL
).replace(/\/$/, '');

export const PUBLIC_SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL?.trim() || DEFAULT_SUPABASE_URL;

export const PUBLIC_SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || DEFAULT_SUPABASE_PUBLISHABLE_KEY;
