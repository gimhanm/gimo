const PLACEHOLDER_URL = 'your-project-id'
const PLACEHOLDER_KEY = 'your-anon-key'

export function isSupabaseConfigured() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !anonKey) {
    return false
  }

  if (url.includes(PLACEHOLDER_URL) || anonKey === PLACEHOLDER_KEY) {
    return false
  }

  if (!url.startsWith('https://') || !url.includes('.supabase.co')) {
    return false
  }

  if (!anonKey.startsWith('eyJ')) {
    return false
  }

  return true
}

export function getSupabaseSetupMessage() {
  return (
    'Supabase is not configured. Open .env.local and set NEXT_PUBLIC_SUPABASE_URL and ' +
    'NEXT_PUBLIC_SUPABASE_ANON_KEY using values from your Supabase project API settings ' +
    '(https://supabase.com/dashboard/project/_/settings/api), then restart the dev server.'
  )
}

export function getSupabaseEnv() {
  if (!isSupabaseConfigured()) {
    return null
  }

  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL!,
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  }
}

export function getSupabaseEnvOrThrow(context = 'Supabase client') {
  const env = getSupabaseEnv()

  if (!env) {
    throw new Error(`${context}: ${getSupabaseSetupMessage()}`)
  }

  return env
}

export function getAuthErrorMessage(error: unknown) {
  if (error instanceof TypeError && error.message === 'Failed to fetch') {
    return getSupabaseSetupMessage()
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'An error occurred'
}
