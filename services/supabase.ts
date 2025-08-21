import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

// The Supabase URL and public anon key are now hardcoded.
const supabaseUrl = 'https://fluuiotkzfskizhdvoti.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZsdXVpb3RremZza2l6aGR2b3RpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM5NjgyNTMsImV4cCI6MjA2OTU0NDI1M30.xVzzwfdNSX8Zb4LM6vVBH9V-j9gkCDWl_v-wc_in_60';

// The Supabase client is now always initialized with the provided credentials.
export const supabase: SupabaseClient<Database> = createClient<Database>(supabaseUrl, supabaseAnonKey);
