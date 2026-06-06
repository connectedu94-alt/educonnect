import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://atgxqrawctufpazdkhow.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF0Z3hxcmF3Y3R1ZnBhemRraG93Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA2ODAxMTYsImV4cCI6MjA5NjI1NjExNn0.FKMvn4YMlHBhonxoQEpskKtoaCZUfpn9n_qtwdjG0wY'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
