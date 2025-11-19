import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Issue = {
  id: string
  reporter_name: string
  issue_description: string
  location: string
  priority: 'high' | 'medium' | 'low'
  status: 'pending' | 'resolved'
  image_url: string | null
  created_at: string
  resolved_at: string | null
}
