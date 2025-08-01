import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://sjgaesjelcblqrfujdvj.supabase.co"
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNqZ2Flc2plbGNibHFyZnVqZHZqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwNjE1MjQsImV4cCI6MjA2OTYzNzUyNH0.KXDTW7-nBB4eXas-gTdAm95MjSle-SXO3ArCLh2skI8"

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase URL and anonymous key are required.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
