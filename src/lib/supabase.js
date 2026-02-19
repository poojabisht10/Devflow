import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !key) {
  console.error(
    '⚠️  Missing Supabase env vars.\n' +
    'Copy .env.example → .env and fill in your project URL and anon key.\n' +
    'Get them at: https://supabase.com → your project → Settings → API'
  )
}

export const supabase = createClient(url || '', key || '')
