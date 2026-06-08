import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/$/, '')

const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()

console.log('SUPABASE URL:', supabaseUrl)
console.log('SUPABASE KEY EXISTS:', Boolean(supabaseAnonKey))

if (!supabaseUrl) {
  throw new Error('Thiếu NEXT_PUBLIC_SUPABASE_URL trong file .env.local')
}

if (!supabaseAnonKey) {
  throw new Error('Thiếu NEXT_PUBLIC_SUPABASE_ANON_KEY trong file .env.local')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
})