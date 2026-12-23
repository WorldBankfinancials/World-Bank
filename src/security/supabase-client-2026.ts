/**
 * Well Bank — 2026 Supabase Client Security Layer
 * 
 * In accordance with 2026 Supabase standards:
 * - Browser / Client-Side: Uses Publishable Key (replaces legacy anon key)
 * - Server / Edge Functions: Uses Secret Key (replaces legacy service_role key)
 * - Full backward-compatibility with legacy VITE_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://icbsxmrmorkdgxtumamu.supabase.co';
const DEFAULT_PUBLISHABLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImljYnN4bXJtb3JrZGd4dHVtYW11Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ3NTkxMDksImV4cCI6MjA3MDMzNTEwOX0.GDBjj7flp-6sLjfHh3mil31zPq_97Tvfw47Oz5KxKqk';

/**
 * Retrieves the client-safe Supabase Publishable Key
 */
export function getSupabasePublishableKey(): string {
  if (typeof process !== 'undefined' && process.env) {
    return (
      process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
      process.env.VITE_SUPABASE_ANON_KEY ||
      process.env.SUPABASE_ANON_KEY ||
      DEFAULT_PUBLISHABLE_KEY
    );
  }
  return DEFAULT_PUBLISHABLE_KEY;
}

/**
 * Retrieves the server-only Supabase Secret Key (admin privileges)
 */
export function getSupabaseSecretKey(): string {
  if (typeof process !== 'undefined' && process.env) {
    return (
      process.env.SUPABASE_SECRET_KEY ||
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      getSupabasePublishableKey()
    );
  }
  return getSupabasePublishableKey();
}

/**
 * Retrieves the base Supabase Project URL
 */
export function getSupabaseProjectUrl(): string {
  if (typeof process !== 'undefined' && process.env) {
    return process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL;
  }
  return DEFAULT_SUPABASE_URL;
}

let _browserClient: SupabaseClient | null = null;
let _serverAdminClient: SupabaseClient | null = null;

/**
 * Factory for browser-safe client using Publishable Key
 */
export function createBrowserSupabaseClient(): SupabaseClient {
  if (!_browserClient) {
    _browserClient = createClient(getSupabaseProjectUrl(), getSupabasePublishableKey(), {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return _browserClient;
}

/**
 * Factory for server-only admin client using Secret Key
 */
export function createServerAdminSupabaseClient(): SupabaseClient {
  if (!_serverAdminClient) {
    _serverAdminClient = createClient(getSupabaseProjectUrl(), getSupabaseSecretKey(), {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return _serverAdminClient;
}
