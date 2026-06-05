import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

const isUrlValid = supabaseUrl.startsWith('http://') || supabaseUrl.startsWith('https://')

export const supabase = createClient(
  isUrlValid ? supabaseUrl : 'https://placeholder-project-please-change-me.supabase.co',
  isUrlValid && supabaseAnonKey && supabaseAnonKey !== 'PASTE_SUPABASE_ANON_KEY_HERE'
    ? supabaseAnonKey
    : 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.dummy-anon-key'
)

