import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

// Load Supabase credentials from environment variables
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

let supabase: SupabaseClient<Database> | null = null;
let configError: string | null = null;

if (!supabaseUrl || !supabaseAnonKey) {
  configError = 'Supabase URL or Anon Key is not configured. Please set SUPABASE_URL and SUPABASE_ANON_KEY environment variables.';
} else {
  try {
    supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);
  } catch (error: any) {
    configError = `Failed to initialize Supabase client: ${error.message}`;
  }
}

// Export the client instance and any configuration error
export { supabase, configError as supabaseConfigError };