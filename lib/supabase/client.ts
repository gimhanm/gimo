import { createBrowserClient } from '@supabase/ssr'
import { getSupabaseEnvOrThrow } from '@/lib/supabase/env'

export function createClient() {
  const { url, anonKey } = getSupabaseEnvOrThrow('Browser Supabase client')

  return createBrowserClient(url, anonKey)
}
